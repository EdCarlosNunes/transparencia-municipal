from fastapi import FastAPI, Depends, Query, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import List, Optional
import models
from database import engine, get_db

models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="API - Dashboard de Transparência Municipal")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/api/resumo")
def get_resumo(ano: Optional[str] = "Todas", db: Session = Depends(get_db)):
    q_rec = db.query(func.sum(models.Receita.valor_arrecadado))
    q_gas = db.query(func.sum(models.Gasto.valor_pago))
    
    if ano and ano != "Todas" and ano.isdigit():
        q_rec = q_rec.filter(models.Receita.ano == int(ano))
        q_gas = q_gas.filter(models.Gasto.ano == int(ano))
        
    total_arrecadado = q_rec.scalar() or 0.0
    total_gasto = q_gas.scalar() or 0.0
    
    return {
        "total_arrecadado": total_arrecadado,
        "total_gasto": total_gasto,
        "saldo": total_arrecadado - total_gasto
    }

@app.get("/api/fornecedores")
def get_fornecedores(ano: Optional[str] = "Todas", secretaria: Optional[str] = None, db: Session = Depends(get_db)):
    q = db.query(
        models.Gasto.empresa_nome,
        models.Gasto.empresa_cnpj,
        func.max(models.Gasto.is_frequent_winner).label("is_frequent_winner"),
        func.count(models.Gasto.id).label("quantidade_contratos"),
        func.sum(models.Gasto.valor_pago).label("valor_total_recebido")
    )
    
    if ano and ano != "Todas" and ano.isdigit():
        q = q.filter(models.Gasto.ano == int(ano))
    if secretaria and secretaria != "Todas":
        q = q.filter(models.Gasto.secretaria == secretaria)
        
    resultados = q.group_by(models.Gasto.empresa_cnpj, models.Gasto.empresa_nome).order_by(func.sum(models.Gasto.valor_pago).desc()).limit(50).all()
    
    return [
        {
            "empresa_nome": r.empresa_nome,
            "cnpj": r.empresa_cnpj,
            "is_frequent_winner": r.is_frequent_winner,
            "quantidade_contratos": r.quantidade_contratos,
            "valor_total_recebido": r.valor_total_recebido
        } for r in resultados
    ]

@app.get("/api/areas")
def get_gastos_por_area(ano: Optional[str] = "Todas", db: Session = Depends(get_db)):
    q = db.query(
        models.Gasto.secretaria,
        func.sum(models.Gasto.valor_pago).label("total")
    )
    
    if ano and ano != "Todas" and ano.isdigit():
        q = q.filter(models.Gasto.ano == int(ano))
        
    resultados = q.group_by(models.Gasto.secretaria).all()
    return [{"nome": r.secretaria, "valor": r.total} for r in resultados]

@app.get("/api/obras")
def get_obras(ano: Optional[str] = "Todas", secretaria: Optional[str] = None, search: Optional[str] = None, db: Session = Depends(get_db)):
    q = db.query(models.Obra)
    
    if ano and ano != "Todas" and ano.isdigit():
        q = q.filter(models.Obra.ano == int(ano))
    if secretaria and secretaria != "Todas":
        q = q.filter(models.Obra.secretaria == secretaria)
    if search:
        q = q.filter(models.Obra.nome_obra.contains(search) | models.Obra.empresa_contratada.contains(search))
        
    return q.all()

@app.get("/api/contratos")
def get_detalhes_contrato(cnpj: str, db: Session = Depends(get_db)):
    """ Retorna todos os contratos de uma empresa específica """
    q = db.query(models.Gasto).filter(models.Gasto.empresa_cnpj == cnpj).order_by(models.Gasto.ano.desc()).all()
    if not q:
        raise HTTPException(status_code=404, detail="Nenhum contrato encontrado para este CNPJ.")
    return q

@app.get("/api/evolucao")
def get_evolucao(db: Session = Depends(get_db)):
    anos_q = db.query(models.Gasto.ano).distinct().order_by(models.Gasto.ano).all()
    anos = [r[0] for r in anos_q]
    
    resultado = []
    for ano in anos:
        arrecadado = db.query(func.sum(models.Receita.valor_arrecadado)).filter(models.Receita.ano == ano).scalar() or 0.0
        gasto = db.query(func.sum(models.Gasto.valor_pago)).filter(models.Gasto.ano == ano).scalar() or 0.0
        resultado.append({
            "ano": str(ano),
            "arrecadado": arrecadado,
            "gasto": gasto
        })
    return resultado

@app.get("/api/receitas/detalhes")
def get_receitas_detalhes(ano: Optional[str] = "Todas", db: Session = Depends(get_db)):
    q = db.query(
        models.Receita.categoria,
        func.sum(models.Receita.valor_arrecadado).label("total")
    )
    if ano and ano != "Todas" and ano.isdigit():
        q = q.filter(models.Receita.ano == int(ano))
        
    resultados = q.group_by(models.Receita.categoria).order_by(func.sum(models.Receita.valor_arrecadado).desc()).all()
    return [{"categoria": r.categoria, "valor": r.total} for r in resultados]

@app.get("/api/alertas")
def get_alertas(ano: Optional[str] = "Todas", db: Session = Depends(get_db)):
    alertas = []
    
    # 1. Alerta de Obras
    q_obras = db.query(models.Obra)
    if ano and ano != "Todas" and ano.isdigit():
        q_obras = q_obras.filter(models.Obra.ano == int(ano))
    obras = q_obras.all()
    
    for obra in obras:
        if obra.valor_reservado > 0:
            perc_pago = (obra.valor_pago / obra.valor_reservado) * 100
            if perc_pago > 80 and obra.percentual_conclusao < 40:
                alertas.append({
                    "tipo": "Obra em Risco",
                    "mensagem": f"A obra '{obra.nome_obra}' já recebeu {perc_pago:.1f}% do orçamento, mas só evoluiu {obra.percentual_conclusao}%.",
                    "criticidade": "alta",
                    "icone": "🚧"
                })
                
    # 2. Alerta de Inexigibilidade Alta
    q_gastos = db.query(
        models.Gasto.empresa_nome,
        func.sum(models.Gasto.valor_pago).label("total_recebido")
    ).filter(models.Gasto.modalidade == "Inexigibilidade")
    
    if ano and ano != "Todas" and ano.isdigit():
        q_gastos = q_gastos.filter(models.Gasto.ano == int(ano))
        
    fornecedores_inex = q_gastos.group_by(models.Gasto.empresa_nome).having(func.sum(models.Gasto.valor_pago) > 500000).all()
    
    for forn in fornecedores_inex:
        valor_formatado = f"R$ {forn.total_recebido:,.2f}".replace(",", "X").replace(".", ",").replace("X", ".")
        alertas.append({
            "tipo": "Alto Volume sem Licitação",
            "mensagem": f"A empresa '{forn.empresa_nome[:20]}...' recebeu {valor_formatado} via Inexigibilidade.",
            "criticidade": "media",
            "icone": "⚖️"
        })
        
    return alertas[:6]
