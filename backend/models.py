from sqlalchemy import Column, Integer, String, Float, Boolean
from database import Base

class Gasto(Base):
    __tablename__ = "gastos"

    id = Column(Integer, primary_key=True, index=True)
    ano = Column(Integer, index=True)
    mes = Column(Integer, index=True)
    secretaria = Column(String, index=True)
    empresa_nome = Column(String)
    empresa_cnpj = Column(String, index=True)
    valor_empenhado = Column(Float, default=0.0)
    valor_liquidado = Column(Float, default=0.0)
    valor_pago = Column(Float, default=0.0)
    descricao_servico = Column(String)
    
    # Novos campos para histórico e detalhamento
    is_frequent_winner = Column(Boolean, default=False)
    objeto_licitacao = Column(String)
    modalidade = Column(String)
    criterio_julgamento = Column(String)
    link_oficial = Column(String)

class Receita(Base):
    __tablename__ = "receitas"

    id = Column(Integer, primary_key=True, index=True)
    ano = Column(Integer, index=True)
    mes = Column(Integer, index=True)
    categoria = Column(String)
    valor_arrecadado = Column(Float, default=0.0)

class Obra(Base):
    __tablename__ = "obras"

    id = Column(Integer, primary_key=True, index=True)
    ano = Column(Integer, index=True)
    nome_obra = Column(String)
    secretaria = Column(String, index=True)
    empresa_contratada = Column(String)
    valor_reservado = Column(Float, default=0.0)
    valor_pago = Column(Float, default=0.0)
    percentual_conclusao = Column(Float, default=0.0)
