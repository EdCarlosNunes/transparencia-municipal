"use client";

import React, { useState, useEffect } from "react";
import { PieChart, Pie, Cell, Tooltip as RechartsTooltip, ResponsiveContainer, BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Legend } from "recharts";
import { Building2, TrendingUp, TrendingDown, Pickaxe, Landmark, Search, Filter, X, Trophy, HelpCircle, FileText, CheckCircle2, AlertTriangle, Coins } from "lucide-react";

// API URL hospedada no Render
const URL_BASE = "https://transparencia-municipal.onrender.com/api";

const DicionarioTooltip = ({ termo, explicacao }: { termo: string, explicacao: string }) => (
  <div className="group relative inline-flex items-center cursor-help ml-1 align-middle">
    <HelpCircle size={14} className="text-slate-400 hover:text-blue-500 transition-colors" />
    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-64 p-3 bg-slate-800 text-white text-xs rounded-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all shadow-xl z-50 pointer-events-none">
      <div className="font-bold text-blue-300 mb-1">{termo}</div>
      {explicacao}
      <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-slate-800"></div>
    </div>
  </div>
);

export default function Dashboard() {
  const [resumo, setResumo] = useState({ total_arrecadado: 0, total_gasto: 0, saldo: 0 });
  const [fornecedores, setFornecedores] = useState([]);
  const [areas, setAreas] = useState([]);
  const [obras, setObras] = useState([]);
  const [evolucao, setEvolucao] = useState([]);
  const [alertas, setAlertas] = useState([]);
  const [receitasDetalhes, setReceitasDetalhes] = useState([]);
  
  const [loading, setLoading] = useState(true);
  // Pode ser "Todas" ou um ano específico
  const [anoFiltro, setAnoFiltro] = useState<string>("Todas");
  const [secretariaFiltro, setSecretariaFiltro] = useState("Todas");

  // Estado do Modal
  const [modalAberto, setModalAberto] = useState(false);
  const [empresaSelecionada, setEmpresaSelecionada] = useState<any>(null);
  const [contratosEmpresa, setContratosEmpresa] = useState<any[]>([]);
  const [loadingContratos, setLoadingContratos] = useState(false);

  // Cores lindas para o gráfico de rosca
  const COLORS = ["#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6", "#14b8a6", "#f43f5e"];

  useEffect(() => {
    async function fetchData() {
      setLoading(true);
      try {
        const queryParams = `?ano=${anoFiltro}&secretaria=${secretariaFiltro}`;
        
        // Chamadas em paralelo para otimizar
        const [resResumo, resForn, resAreas, resObras, resEvo, resAlertas, resRec] = await Promise.all([
          fetch(`${URL_BASE}/resumo?ano=${anoFiltro}`).then(res => res.json()),
          fetch(`${URL_BASE}/fornecedores${queryParams}`).then(res => res.json()),
          fetch(`${URL_BASE}/areas?ano=${anoFiltro}`).then(res => res.json()),
          fetch(`${URL_BASE}/obras${queryParams}`).then(res => res.json()),
          fetch(`${URL_BASE}/evolucao`).then(res => res.json()),
          fetch(`${URL_BASE}/alertas?ano=${anoFiltro}`).then(res => res.json()),
          fetch(`${URL_BASE}/receitas/detalhes?ano=${anoFiltro}`).then(res => res.json())
        ]);
        
        setResumo(resResumo);
        setFornecedores(resForn);
        setAreas(resAreas);
        setObras(resObras);
        setEvolucao(resEvo);
        setAlertas(resAlertas);
        setReceitasDetalhes(resRec);
      } catch (error) {
        console.error("Erro ao carregar dados:", error);
      } finally {
        setLoading(false);
      }
    }
    
    fetchData();
  }, [anoFiltro, secretariaFiltro]);

  const abrirModalEmpresa = async (fornecedor: any) => {
    setEmpresaSelecionada(fornecedor);
    setModalAberto(true);
    setLoadingContratos(true);
    setContratosEmpresa([]);
    try {
      const res = await fetch(`${URL_BASE}/contratos?cnpj=${encodeURIComponent(fornecedor.cnpj)}`);
      if (res.ok) {
        const data = await res.json();
        setContratosEmpresa(data);
      }
    } catch (e) {
      console.error("Erro ao buscar contratos da empresa:", e);
    } finally {
      setLoadingContratos(false);
    }
  };

  const fecharModal = () => {
    setModalAberto(false);
    setTimeout(() => {
      setEmpresaSelecionada(null);
      setContratosEmpresa([]);
    }, 300);
  };

  const formatarMoeda = (valor: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL"
    }).format(valor);
  };

  if (loading && resumo.total_arrecadado === 0) {
    return (
      <div className="flex items-center justify-center p-20">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        <span className="ml-3 text-lg font-medium text-slate-600">Carregando dados públicos...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6 relative">
      {/* 🟢 TÍTULO E FILTROS */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-white p-4 rounded-xl shadow-sm border border-slate-100 mb-8 gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Resumo Financeiro</h2>
          <p className="text-slate-500 text-sm">Entenda onde o dinheiro público está sendo aplicado.</p>
        </div>
        
        <div className="flex flex-wrap gap-3">
          <div className="flex flex-col">
            <label className="text-xs font-semibold text-slate-500 mb-1 uppercase">Ano Base</label>
            <select 
              className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm font-medium focus:ring-2 focus:ring-blue-500 outline-none"
              value={anoFiltro}
              onChange={(e) => setAnoFiltro(e.target.value)}
            >
              <option value="Todas">Todos os Anos (Histórico)</option>
              <option value="2024">2024</option>
              <option value="2023">2023</option>
              <option value="2022">2022</option>
              <option value="2021">2021</option>
              <option value="2020">2020</option>
            </select>
          </div>
          <div className="flex flex-col">
            <label className="text-xs font-semibold text-slate-500 mb-1 uppercase">Filtrar por Área</label>
            <select 
              className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm font-medium focus:ring-2 focus:ring-blue-500 outline-none min-w-[200px]"
              value={secretariaFiltro}
              onChange={(e) => setSecretariaFiltro(e.target.value)}
            >
              <option value="Todas">Todas as Áreas (Visão Geral)</option>
              <option value="Saúde">Saúde</option>
              <option value="Educação">Educação</option>
              <option value="Infraestrutura e Obras">Infraestrutura e Obras</option>
              <option value="Segurança">Segurança</option>
              <option value="Assistência Social">Assistência Social</option>
              <option value="Câmara Municipal">Câmara Municipal</option>
            </select>
          </div>
        </div>
      </div>

      {/* 🔴 CARDS GLOBAIS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-start space-x-4">
          <div className="p-3 bg-emerald-100 text-emerald-600 rounded-xl">
            <TrendingUp size={28} />
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-500 uppercase tracking-wide">Total Arrecadado</p>
            <h3 className="text-3xl font-bold text-slate-800 mt-1">{formatarMoeda(resumo.total_arrecadado)}</h3>
            <p className="text-xs text-slate-400 mt-1">Impostos e repasses no período</p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-start space-x-4">
          <div className="p-3 bg-rose-100 text-rose-600 rounded-xl">
            <TrendingDown size={28} />
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-500 uppercase tracking-wide">Total Gasto</p>
            <h3 className="text-3xl font-bold text-slate-800 mt-1">{formatarMoeda(resumo.total_gasto)}</h3>
            <p className="text-xs text-slate-400 mt-1">Valor efetivamente pago a fornecedores</p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-start space-x-4">
          <div className={`p-3 rounded-xl ${resumo.saldo >= 0 ? 'bg-blue-100 text-blue-600' : 'bg-orange-100 text-orange-600'}`}>
            <Landmark size={28} />
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-500 uppercase tracking-wide">Saldo (Caixa)</p>
            <h3 className="text-3xl font-bold text-slate-800 mt-1">{formatarMoeda(resumo.saldo)}</h3>
            <p className="text-xs text-slate-400 mt-1">Arrecadado vs. Gasto</p>
          </div>
        </div>
      </div>

      {/* ⭐ ALERTAS E EVOLUÇÃO */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6">
        {/* GRÁFICO HISTÓRICO LADO A LADO */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 lg:col-span-2 flex flex-col h-[420px]">
          <h3 className="text-lg font-bold text-slate-800 flex items-center mb-6">
            <span className="w-2 h-6 bg-indigo-500 rounded-full mr-3"></span>
            Evolução Financeira (Gasto vs. Arrecadação)
          </h3>
          <div className="flex-grow w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={evolucao} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="ano" axisLine={false} tickLine={false} tick={{fill: '#64748b'}} />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tickFormatter={(value) => `R$ ${(value / 1000000).toFixed(0)}M`}
                  tick={{fill: '#64748b'}}
                />
                <RechartsTooltip 
                  formatter={(value: number) => formatarMoeda(value)}
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  cursor={{fill: '#f8fafc'}}
                />
                <Legend iconType="circle" />
                <Bar dataKey="arrecadado" name="Total Arrecadado" fill="#10b981" radius={[4, 4, 0, 0]} />
                <Bar dataKey="gasto" name="Total Gasto" fill="#ef4444" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* PAINEL DE ALERTAS */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col h-[420px]">
          <h3 className="text-lg font-bold text-slate-800 flex items-center mb-6">
            <AlertTriangle className="text-rose-500 mr-2" size={24} />
            Alertas Cidadãos
            <DicionarioTooltip 
              termo="Alertas Cidadãos" 
              explicacao="A inteligência artificial verifica automaticamente todas as contas buscando padrões suspeitos ou gastos atípicos." 
            />
          </h3>
          <div className="overflow-y-auto pr-2 space-y-4 scrollbar-thin scrollbar-thumb-slate-200">
            {alertas.length === 0 ? (
              <div className="text-center py-10">
                <CheckCircle2 className="mx-auto text-emerald-400 mb-2" size={32} />
                <p className="text-slate-500 font-medium text-sm">Nenhum sinal de risco detectado.</p>
              </div>
            ) : (
              alertas.map((alerta: any, idx: number) => (
                <div key={idx} className={`p-4 rounded-xl border-l-4 ${alerta.criticidade === 'alta' ? 'bg-rose-50 border-rose-500' : 'bg-amber-50 border-amber-500'}`}>
                  <div className="flex items-start gap-3">
                    <span className="text-2xl" role="img" aria-label="ícone">{alerta.icone}</span>
                    <div>
                      <h4 className={`text-sm font-bold ${alerta.criticidade === 'alta' ? 'text-rose-800' : 'text-amber-800'}`}>
                        {alerta.tipo}
                      </h4>
                      <p className={`text-xs mt-1 leading-relaxed ${alerta.criticidade === 'alta' ? 'text-rose-600' : 'text-amber-700'}`}>
                        {alerta.mensagem}
                      </p>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
        {/* 💰 DE ONDE VEM O DINHEIRO */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <h3 className="text-lg font-bold text-slate-800 flex items-center mb-6">
            <Coins className="text-emerald-500 mr-2" size={24} />
            De onde vem o dinheiro?
          </h3>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={receitasDetalhes}
                layout="vertical"
                margin={{ top: 5, right: 30, left: 10, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#f1f5f9" />
                <XAxis type="number" axisLine={false} tickLine={false} tickFormatter={(value) => ` ${(value / 1000000).toFixed(0)}M`} tick={{fill: '#64748b', fontSize: 11}} />
                <YAxis dataKey="categoria" type="category" width={110} tick={{fill: '#475569', fontSize: 11}} axisLine={false} tickLine={false} />
                <RechartsTooltip 
                  formatter={(value: number) => formatarMoeda(value)}
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  cursor={{fill: '#f8fafc'}}
                />
                <Bar dataKey="valor" name="Valor Arrecadado" fill="#10b981" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 🟠 GRÁFICO POR ÁREA */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <h3 className="text-lg font-bold text-slate-800 flex items-center mb-6">
            <span className="w-2 h-6 bg-blue-500 rounded-full mr-3"></span>
            Com o que se gasta?
          </h3>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={areas}
                  cx="50%"
                  cy="50%"
                  innerRadius={80}
                  outerRadius={120}
                  paddingAngle={2}
                  dataKey="valor"
                  nameKey="nome"
                >
                  {areas.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <RechartsTooltip 
                  formatter={(value: number) => formatarMoeda(value)}
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
                <Legend verticalAlign="bottom" height={36} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 mt-6">
        {/* 🟣 RANKING DE EMPRESAS */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col h-[450px]">
          <h3 className="text-lg font-bold text-slate-800 flex items-center mb-6">
            <span className="w-2 h-6 bg-purple-500 rounded-full mr-3"></span>
            Para quem vai o dinheiro?
            <DicionarioTooltip 
              termo="Fornecedores" 
              explicacao="São as empresas ou pessoas contratadas pela Prefeitura para fornecer produtos, fazer obras ou prestar serviços." 
            />
          </h3>
          
          <div className="overflow-y-auto flex-grow pr-2 scrollbar-thin scrollbar-thumb-slate-200">
            <table className="min-w-full text-left text-sm whitespace-nowrap">
              <thead className="sticky top-0 bg-white/95 backdrop-blur z-10 border-b border-slate-100">
                <tr>
                  <th className="py-3 font-semibold text-slate-500 uppercase">Empresa</th>
                  <th className="py-3 font-semibold text-slate-500 uppercase text-center">Nº Contratos</th>
                  <th className="py-3 font-semibold text-slate-500 uppercase text-right">Valor Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {fornecedores.map((forn: any, i) => (
                  <tr 
                    key={i} 
                    className="hover:bg-blue-50 transition-colors cursor-pointer group"
                    onClick={() => abrirModalEmpresa(forn)}
                  >
                    <td className="py-4 font-medium text-slate-800">
                      <div className="flex items-center">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center mr-3 hidden sm:flex shrink-0 transition-colors ${forn.is_frequent_winner ? 'bg-amber-100 text-amber-600' : 'bg-slate-100 text-slate-400 group-hover:bg-blue-100 group-hover:text-blue-500'}`}>
                          {forn.is_frequent_winner ? <Trophy size={16} /> : <Building2 size={16} />}
                        </div>
                        <div>
                          <div className="flex items-center flex-wrap gap-2">
                            <p className="text-sm font-semibold truncate max-w-[200px] xl:max-w-xs">{forn.empresa_nome}</p>
                            {forn.is_frequent_winner && (
                              <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-700 border border-amber-200 uppercase tracking-widest shrink-0">
                                🏆 Frequente
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-slate-400 font-mono mt-0.5">{forn.cnpj}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 text-center font-medium text-slate-600">
                      <span className="bg-slate-50/80 px-2 py-1 rounded-lg border border-slate-100 group-hover:bg-white">{forn.quantidade_contratos}</span>
                    </td>
                    <td className="py-4 text-right font-bold text-slate-700 group-hover:text-blue-600">{formatarMoeda(forn.valor_total_recebido)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* 🔵 OBRAS E PROJETOS */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 mt-6">
        <h3 className="text-lg font-bold text-slate-800 flex items-center mb-6">
          <span className="w-2 h-6 bg-orange-500 rounded-full mr-3"></span>
          Onde o dinheiro está sendo aplicado? (Obras em Andamento)
        </h3>
        
        {obras.length === 0 ? (
          <div className="text-center py-10 bg-slate-50 rounded-xl border border-dashed border-slate-200">
            <Pickaxe className="mx-auto text-slate-400 mb-2" size={32} />
            <p className="text-slate-500 font-medium">Nenhuma obra encontrada para estes filtros.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {obras.map((obra: any, i) => (
              <div key={i} className="border border-slate-200 rounded-xl p-5 hover:border-blue-400 transition-colors bg-gradient-to-br from-white to-slate-50/50">
                <div className="flex justify-between items-start mb-3">
                  <h4 className="font-bold text-slate-800 leading-tight">{obra.nome_obra}</h4>
                  <span className="px-2.5 py-1 bg-blue-100 text-blue-700 text-xs font-bold rounded-full">{obra.percentual_conclusao}% Concluída</span>
                </div>
                
                <p className="text-xs text-slate-500 mb-4 flex items-center">
                  <Building2 size={14} className="mr-1.5 opacity-70" /> {obra.empresa_contratada}
                </p>
                
                <div className="space-y-3">
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-slate-500">Dinheiro Reservado:</span>
                    <span className="font-semibold text-slate-700">{formatarMoeda(obra.valor_reservado)}</span>
                  </div>
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-slate-500">Dinheiro Pago:</span>
                    <span className="font-semibold text-emerald-600">{formatarMoeda(obra.valor_pago)}</span>
                  </div>
                  
                  {/* Barra de progresso financeira */}
                  <div className="w-full bg-slate-100 rounded-full h-2 mt-2">
                    <div 
                      className="bg-emerald-500 h-2 rounded-full" 
                      style={{ width: `${Math.min((obra.valor_pago / obra.valor_reservado) * 100, 100)}%` }}
                    ></div>
                  </div>
                  <p className="text-right text-[10px] text-slate-400 uppercase font-semibold">
                    {((obra.valor_pago / obra.valor_reservado) * 100).toFixed(1)}% do valor pago
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 🔴 MODAL DE DETALHAMENTO DE EMPRESA */}
      {modalAberto && empresaSelecionada && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm transition-opacity">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in zoom-in duration-200">
            {/* Header Modal */}
            <div className="bg-slate-50 border-b border-slate-100 p-6 flex justify-between items-start">
              <div className="pr-4">
                <div className="flex items-center gap-2 mb-1">
                  <h2 className="text-2xl font-bold text-slate-800">{empresaSelecionada.empresa_nome}</h2>
                  {empresaSelecionada.is_frequent_winner && (
                    <span className="inline-flex items-center px-2 py-1 rounded-md text-xs font-bold bg-amber-100 text-amber-700 border border-amber-200 tracking-wide">
                      <Trophy size={14} className="mr-1" /> Fornecedor Frequente
                    </span>
                  )}
                </div>
                <p className="text-slate-500 font-mono text-sm">CNPJ: {empresaSelecionada.cnpj}</p>
                <div className="flex gap-4 mt-3">
                  <div className="bg-white px-3 py-1.5 rounded border border-slate-200">
                    <span className="text-xs text-slate-400 block uppercase font-bold tracking-wider">Valor Recebido</span>
                    <span className="text-lg font-bold text-slate-700">{formatarMoeda(empresaSelecionada.valor_total_recebido)}</span>
                  </div>
                  <div className="bg-white px-3 py-1.5 rounded border border-slate-200">
                    <span className="text-xs text-slate-400 block uppercase font-bold tracking-wider">Contratos</span>
                    <span className="text-lg font-bold text-slate-700">{empresaSelecionada.quantidade_contratos}</span>
                  </div>
                </div>
              </div>
              <button 
                onClick={fecharModal}
                className="p-2 bg-white border border-slate-200 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors shrink-0"
              >
                <X size={20} />
              </button>
            </div>

            {/* Conteúdo Modal */}
            <div className="p-6 overflow-y-auto flex-grow bg-slate-50/50">
              <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center">
                <FileText size={20} className="mr-2 text-blue-500" /> Histórico de Contratos
              </h3>

              {loadingContratos ? (
                <div className="flex flex-col items-center justify-center py-12">
                  <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600 mb-4"></div>
                  <p className="text-slate-500">Buscando detalhes cidadãos dos contratos...</p>
                </div>
              ) : contratosEmpresa.length === 0 ? (
                <div className="text-center py-10 bg-white rounded-xl border border-dashed border-slate-200">
                  <p className="text-slate-500">Nenhum detalhe adicional encontrado.</p>
                </div>
              ) : (
                <div className="space-y-6">
                  {contratosEmpresa.map((contrato, i) => (
                    <div key={i} className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                      <div className="border-b border-slate-100 bg-slate-50 p-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                        <div className="flex items-center gap-3">
                          <span className="bg-blue-100 text-blue-700 font-bold px-2.5 py-1 rounded text-sm">Ano {contrato.ano}</span>
                          <span className="text-slate-600 font-medium">Sec. de {contrato.secretaria}</span>
                        </div>
                        <div className="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-end">
                          <span className="font-bold text-emerald-600">{formatarMoeda(contrato.valor_pago)}</span>
                          {contrato.link_oficial && (
                            <a href={contrato.link_oficial} target="_blank" rel="noopener noreferrer" className="bg-white border border-slate-200 hover:border-blue-400 hover:bg-blue-50 text-blue-600 px-3 py-1.5 rounded-lg text-xs font-bold flex items-center transition-all shadow-sm">
                              Ver Oficial 🔗
                            </a>
                          )}
                        </div>
                      </div>
                      
                      <div className="p-5 grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Coluna 1: O que é isso? */}
                        <div>
                          <h4 className="text-sm font-bold text-slate-800 uppercase tracking-wide mb-2 flex items-center text-blue-600">
                            <span className="bg-blue-100 w-6 h-6 rounded-full flex items-center justify-center mr-2 text-xs">1</span>
                            O que a prefeitura comprou?
                          </h4>
                          <div className="bg-slate-50 p-4 rounded-lg border border-slate-100 text-sm text-slate-700 h-full">
                            <p className="leading-relaxed">{contrato.objeto_licitacao || "Descrição não informada nos dados abertos."}</p>
                          </div>
                        </div>

                        {/* Coluna 2: Por que ganhou? */}
                        <div>
                          <h4 className="text-sm font-bold text-slate-800 uppercase tracking-wide mb-2 flex items-center text-purple-600">
                            <span className="bg-purple-100 w-6 h-6 rounded-full flex items-center justify-center mr-2 text-xs">2</span>
                            Por que esta empresa ganhou?
                          </h4>
                          <div className="bg-slate-50 p-4 rounded-lg border border-slate-100 text-sm h-full flex flex-col justify-center">
                            
                            <div className="mb-3">
                              <span className="text-slate-500 font-semibold text-xs block mb-1">
                                FORMA DE CONTRATAÇÃO ("Modalidade")
                                <DicionarioTooltip 
                                  termo="Modalidade de Licitação" 
                                  explicacao="É a regra do jogo. Se é um Pregão, quem cobra menos ganha. Se é Inexigibilidade, significa que só aquela empresa sabia fazer." 
                                />
                              </span>
                              <div className="flex items-center text-slate-800 font-medium">
                                <CheckCircle2 size={16} className="text-purple-500 mr-2" />
                                {contrato.modalidade}
                              </div>
                            </div>
                            
                            <div>
                               <span className="text-slate-500 font-semibold text-xs block mb-1">
                                MOTIVO DA VITÓRIA ("Critério")
                                <DicionarioTooltip 
                                  termo="Critério de Julgamento" 
                                  explicacao="Explica por que a empresa x venceu as outras na competição pelos recursos públicos." 
                                />
                              </span>
                              <div className="bg-purple-50 text-purple-800 px-3 py-2 rounded border border-purple-100 inline-block font-medium">
                                {contrato.criterio_julgamento || "Menor Preço"}
                              </div>
                            </div>

                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
            
            <div className="bg-slate-50 p-4 border-t border-slate-100 text-center">
              <p className="text-xs text-slate-500 font-medium flex items-center justify-center">
                <HelpCircle size={14} className="mr-1.5" /> Clique nos ícones de interrogação <span className="text-blue-500 font-bold mx-1">?</span> para abrir o Dicionário Cidadão.
              </p>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

