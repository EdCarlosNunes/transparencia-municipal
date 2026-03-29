import schedule
import time
import pandas as pd
import sqlite3
from datetime import date
from sqlalchemy.orm import Session
from database import SessionLocal, engine
import models
import random

models.Base.metadata.create_all(bind=engine)

def fetch_and_process_data():
    print(f"[{time.strftime('%Y-%m-%d %H:%M:%S')}] Iniciando extração de dados históricos...")
    
    secretarias = ["Saúde", "Educação", "Infraestrutura e Obras", "Segurança", "Assistência Social", "Câmara Municipal"]
    empresas = [
        {"nome": "Petróleo Brasileiro S.A. - Petrobras", "cnpj": "33.000.167/0001-01", "bias": 5}, # Ganha muito
        {"nome": "Banco do Brasil S.A.", "cnpj": "00.000.000/0001-91", "bias": 1},
        {"nome": "Vale S.A.", "cnpj": "33.592.510/0001-54", "bias": 4},
        {"nome": "Ambev S.A.", "cnpj": "07.526.557/0001-00", "bias": 2},
        {"nome": "JBS S/A", "cnpj": "02.916.265/0001-60", "bias": 6},     # Ganha muito
        {"nome": "Weg Equipamentos Eletricos S.A.", "cnpj": "07.175.725/0001-60", "bias": 1}
    ]
    
    modalidades = ["Pregão Eletrônico", "Inexigibilidade", "Dispensa", "Concorrência", "Tomada de Preços"]
    criterios = ["Menor Preço", "Técnica e Preço", "Melhor Técnica", "Maior Lance ou Oferta"]
    
    ano_atual = date.today().year
    anos = list(range(ano_atual - 4, ano_atual + 1)) # Últimos 5 anos
    
    gastos_mock = []
    
    # Gerar dados falsos de despesas para os últimos 5 anos
    for ano in anos:
        # Empresas de "bias" alto têm mais chance de serem sorteadas
        empresa_pool = []
        for emp in empresas:
            empresa_pool.extend([emp] * emp["bias"])
            
        for _ in range(random.randint(50, 150)):
            empresa = random.choice(empresa_pool)
            sec = random.choice(secretarias)
            empenho = round(random.uniform(5000, 500000), 2)
            liquidado = round(empenho * random.uniform(0.5, 1.0), 2)
            pago = round(liquidado * random.uniform(0.5, 1.0), 2)
            
            modalidade = random.choice(modalidades)
            criterio = "Menor Preço" if modalidade == "Pregão Eletrônico" else random.choice(criterios)
            if modalidade in ["Inexigibilidade", "Dispensa"]:
                criterio = "Notório Especialista / Valor inferior ao limite legal"
                
            objeto_licitacao = f"Aquisição de bens/serviços para atendimento da demanda anual da secretaria de {sec}. Fornecimento de insumos e mão de obra conforme edital."
            
            gastos_mock.append({
                "ano": ano,
                "mes": random.randint(1, 12),
                "secretaria": sec,
                "empresa_nome": empresa["nome"],
                "empresa_cnpj": empresa["cnpj"],
                "valor_empenhado": empenho,
                "valor_liquidado": liquidado,
                "valor_pago": pago,
                "descricao_servico": "Serviços prestados: " + sec,
                "objeto_licitacao": objeto_licitacao,
                "modalidade": modalidade,
                "criterio_julgamento": criterio,
                "link_oficial": f"https://portaldatransparencia.gov.br/busca?termo={empresa['cnpj']}"
            })
        
    df_gastos = pd.DataFrame(gastos_mock)
    df_gastos.drop_duplicates(inplace=True)
    df_gastos.fillna(0, inplace=True)
    
    # ANÁLISE DE RECORRÊNCIA E CRUZAMENTO (PANDAS)
    # Contar quantidade de contratos ganhos por empresa ao longo de todos os anos
    frequencia = df_gastos.groupby("empresa_cnpj").size().reset_index(name="qtd_contratos")
    # Limite para considerar frequente (ex: topo 20% repetições)
    limite_frequencia = frequencia["qtd_contratos"].quantile(0.80) 
    frequentes_cnpjs = frequencia[frequencia["qtd_contratos"] >= limite_frequencia]["empresa_cnpj"].tolist()
    
    df_gastos["is_frequent_winner"] = df_gastos["empresa_cnpj"].isin(frequentes_cnpjs)
    
    # Salvar no banco SQLite
    db = SessionLocal()
    try:
        db.query(models.Gasto).delete()
        db.query(models.Obra).delete()
        db.query(models.Receita).delete()
        
        for _, row in df_gastos.iterrows():
            gasto = models.Gasto(
                ano=row["ano"],
                mes=row["mes"],
                secretaria=row["secretaria"],
                empresa_nome=row["empresa_nome"],
                empresa_cnpj=row["empresa_cnpj"],
                valor_empenhado=row["valor_empenhado"],
                valor_liquidado=row["valor_liquidado"],
                valor_pago=row["valor_pago"],
                descricao_servico=row["descricao_servico"],
                is_frequent_winner=row["is_frequent_winner"],
                objeto_licitacao=row["objeto_licitacao"],
                modalidade=row["modalidade"],
                criterio_julgamento=row["criterio_julgamento"],
                link_oficial=row["link_oficial"]
            )
            db.add(gasto)
            
        # Obras para os últimos 5 anos
        obras = []
        for ano in anos:
            obras.extend([
                models.Obra(ano=ano, nome_obra=f"Reforma da UBS Vila Nova ({ano})", secretaria="Saúde", empresa_contratada="Construtora Alfa LTDA", valor_reservado=1500000, valor_pago=500000, percentual_conclusao=33.5),
                models.Obra(ano=ano, nome_obra=f"Construção Creche Municipal ({ano})", secretaria="Educação", empresa_contratada="Construtora Alfa LTDA", valor_reservado=3200000, valor_pago=3000000, percentual_conclusao=95.0),
                models.Obra(ano=ano, nome_obra=f"Pavimentação Av. Principal ({ano})", secretaria="Infraestrutura e Obras", empresa_contratada="Tecnologia GovBR", valor_reservado=850000, valor_pago=100000, percentual_conclusao=15.0),
            ])
        db.add_all(obras)
        
        for ano in anos:
            total_pago = df_gastos[df_gastos["ano"] == ano]["valor_pago"].sum()
            total_arrecadado = total_pago * random.uniform(1.05, 1.15)
            
            categorias = [
                ("ICMS (Repasse Estadual)", 0.30),
                ("FPM (Repasse Federal)", 0.25),
                ("IPTU (Imposto Predial/Territorial)", 0.20),
                ("FUNDEB (Educação básica)", 0.15),
                ("ISS (Imposto sobre Serviços)", 0.10)
            ]
            
            for cat_nome, percentual in categorias:
                valor_cat = total_arrecadado * (percentual + random.uniform(-0.02, 0.02)) # variação natural
                receita = models.Receita(ano=ano, mes=1, categoria=cat_nome, valor_arrecadado=valor_cat)
                db.add(receita)

        db.commit()
        print(f"[{time.strftime('%Y-%m-%d %H:%M:%S')}] Processamento concluído. {len(df_gastos)} registros salvos.")
    except Exception as e:
        print("Erro ao atualizar banco de dados:", e)
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    fetch_and_process_data()
