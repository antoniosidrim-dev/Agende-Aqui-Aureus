(function(){
const chaveServicos='aureus-servicos-v1';
const chaveReservas='aureus-reservas-v1';
const chaveEnvios='aureus-envios-v1';
const chaveTentativas='aureus-tentativas-login-v1';

const servicosPadrao=[
  {id:'site-profissional',nome:'Criação de site profissional',descricao:'Site responsivo, organizado e preparado para apresentar seu negócio.',categoria:'Desenvolvimento web',duracao:60,prazo:'7 a 15 dias úteis',preco:'Sob consulta',imagem:'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=900&h=600&fit=crop',ativo:true},
  {id:'sistema-web',nome:'Sistema web personalizado',descricao:'Sistema sob medida para processos e operações específicas.',categoria:'Sistemas',duracao:90,prazo:'20 a 45 dias úteis',preco:'Sob consulta',imagem:'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=900&h=600&fit=crop',ativo:true},
  {id:'landing-page',nome:'Landing page',descricao:'Página focada em conversão com estrutura clara e responsiva.',categoria:'Marketing digital',duracao:45,prazo:'5 a 10 dias úteis',preco:'Sob consulta',imagem:'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=900&h=600&fit=crop',ativo:true},
  {id:'loja-virtual',nome:'Loja virtual',descricao:'Estrutura para catálogo, pedidos e vendas online.',categoria:'Comércio digital',duracao:90,prazo:'15 a 30 dias úteis',preco:'Sob consulta',imagem:'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=900&h=600&fit=crop',ativo:true},
  {id:'manutencao',nome:'Manutenção de site',descricao:'Correções, atualizações e melhorias em sistemas existentes.',categoria:'Suporte',duracao:60,prazo:'2 a 7 dias úteis',preco:'Sob consulta',imagem:'https://images.unsplash.com/photo-1587620962725-abab7fe55159?w=900&h=600&fit=crop',ativo:true},
  {id:'consultoria',nome:'Consultoria e levantamento de requisitos',descricao:'Reunião técnica para escopo, arquitetura e planejamento.',categoria:'Planejamento',duracao:60,prazo:'3 a 5 dias úteis',preco:'Sob consulta',imagem:'https://images.unsplash.com/photo-1556761175-b413da4baf72?w=900&h=600&fit=crop',ativo:true}
];

function lerLocal(chave,padrao){
  try{
    const texto=localStorage.getItem(chave);
    if(!texto)return padrao;
    const valor=JSON.parse(texto);
    if(valor===null||typeof valor==='undefined')return padrao;
    return valor;
  }catch(erro){return padrao}
}
function salvarLocal(chave,valor){
  if(valor===null||typeof valor==='undefined')throw new Error('Dados locais inválidos');
  localStorage.setItem(chave,JSON.stringify(valor));
}

const servicosCarregados=lerLocal(chaveServicos,servicosPadrao);
let servicosAureus=servicosCarregados.filter(servico=>servico&&typeof servico.id==='string'&&typeof servico.nome==='string'&&typeof servico.descricao==='string'&&typeof servico.ativo==='boolean').map(servico=>({...servico,duracao:Number(servico.duracao)||60,prazo:String(servico.prazo||'Prazo definido pela Aureus'),preco:String(servico.preco||'Sob consulta'),imagem:String(servico.imagem||'')}));
if(!servicosAureus.length)servicosAureus=servicosPadrao;

const reservasPadrao=[
  {id:'demonstração-1',cliente:'Maria Costa',email:'maria@example.com',telefone:'11999990001',mensagem:'',servico:'Criação de site profissional',data:'2026-12-29',hora:'09:00',estado:'Confirmado',motivoCancelamento:''},
  {id:'demonstração-2',cliente:'João Lima',email:'joao@example.com',telefone:'11999990002',mensagem:'',servico:'Consultoria e levantamento de requisitos',data:'2026-12-29',hora:'11:30',estado:'Pendente',motivoCancelamento:''}
];
const estadosPermitidos=['Pendente','Confirmado','Concluido','Cancelado','Reagendamento solicitado'];
let reservasAureus=lerLocal(chaveReservas,reservasPadrao).filter(reserva=>reserva&&typeof reserva.id==='string'&&typeof reserva.cliente==='string'&&typeof reserva.email==='string'&&typeof reserva.telefone==='string'&&typeof reserva.servico==='string'&&typeof reserva.data==='string'&&typeof reserva.hora==='string'&&estadosPermitidos.includes(reserva.estado)).map(reserva=>({...reserva,mensagem:String(reserva.mensagem||''),motivoCancelamento:String(reserva.motivoCancelamento||'')}));
if(!reservasAureus.length)reservasAureus=reservasPadrao;

let etapaAtual=1;
let servicoSelecionado=null;
let dataSelecionada=null;
let horarioSelecionado=null;
let modoAdministrativo=false;

const aplicacao=document.getElementById('aplicacao-aureus');
const conteudoInicial=aplicacao.innerHTML;

function mostrarAviso(mensagem){const aviso=document.getElementById('aviso-aureus');aviso.textContent=mensagem;aviso.classList.add('mostrar');setTimeout(()=>aviso.classList.remove('mostrar'),2800)}
function abrirModal(id){const modal=document.getElementById(id);modal.classList.add('aberto');modal.setAttribute('aria-hidden','false');document.body.style.overflow='hidden'}
function fecharModal(modal){modal.classList.remove('aberto');modal.setAttribute('aria-hidden','true');document.body.style.overflow=''}

setTimeout(()=>document.getElementById('tela-abertura')?.classList.add('oculta'),850);
setTimeout(()=>document.getElementById('tela-abertura')?.remove(),1350);

function servicosAtivos(){return servicosAureus.filter(servico=>servico.ativo)}
function encontrarServico(id){return servicosAtivos().find(servico=>servico.id===id)||servicosAtivos()[0]}

function renderizarServicosInicio(){
  const grade=document.getElementById('grade-servicos-inicio');
  if(!grade)return;
  grade.innerHTML=servicosAtivos().slice(0,3).map(servico=>cartaoServico(servico)).join('');
  vincularBotoesServico();
}

function cartaoServico(servico){
  return `<article class="cartao-servico"><img class="imagem-servico" src="${servico.imagem}" alt="${servico.nome}" loading="lazy"><div class="conteudo-servico"><h3>${servico.nome}</h3><p>${servico.descricao}</p><div class="meta-servico"><span>${servico.duracao} min · ${servico.prazo}</span><strong>${servico.preco}</strong></div><button class="botao botao-primario" style="width:100%;margin-top:14px" data-agendar="${servico.id}">Agendar serviço</button></div></article>`;
}

function vincularBotoesServico(){document.querySelectorAll('[data-agendar]').forEach(botao=>botao.addEventListener('click',()=>abrirAgendamento(encontrarServico(botao.dataset.agendar))))}

function navegar(visao){
  document.getElementById('menu-principal').classList.remove('aberto');
  if(visao==='inicio'){aplicacao.innerHTML=conteudoInicial;renderizarServicosInicio();vincularNavegacao();vincularBotoesInicio();vincularConsulta();window.scrollTo({top:0,behavior:'smooth'})}
  if(visao==='servicos'){renderizarPaginaServicos();window.scrollTo({top:0,behavior:'smooth'})}
  if(visao==='como-funciona'){document.getElementById('secao-como-funciona')?.scrollIntoView({behavior:'smooth'})}
  if(visao==='painel'){if(modoAdministrativo)renderizarPainel();else abrirModal('modal-autenticacao')}
}

function vincularNavegacao(){document.querySelectorAll('[data-visao]').forEach(botao=>botao.addEventListener('click',()=>navegar(botao.dataset.visao)))}

function vincularBotoesInicio(){
  document.getElementById('agendar-servico-inicio')?.addEventListener('click',()=>abrirAgendamento());
  vincularBotoesServico();
}

function renderizarPaginaServicos(){
  aplicacao.innerHTML=`<section class="pagina-servicos"><div class="conteiner"><div class="cabecalho-secao"><div><span class="chave">Exclusivo da Aureus</span><h1>Serviços de programação</h1></div></div><div class="grade-pagina-servicos">${servicosAtivos().map(cartaoServico).join('')}</div></div></section>`;
  vincularBotoesServico();
}


function horarioOcupado(data,hora){return reservasAureus.some(reserva=>reserva.data===data&&reserva.hora===hora&&reserva.estado!=='Cancelado')}

function atualizarHorarios(){
  const grade=document.getElementById('grade-horarios');
  if(!dataSelecionada){grade.innerHTML='<p>Escolha uma data para ver os horários disponíveis.</p>';return}
  const horarios=['09:00','09:30','10:30','11:00','14:00','14:30','15:30','16:30'];
  grade.innerHTML=horarios.map(hora=>{const ocupado=horarioOcupado(dataSelecionada,hora);return `<button class="opcao-horario" data-horario="${hora}" ${ocupado?'disabled':''}>${ocupado?'Ocupado':hora}</button>`}).join('');
  document.querySelectorAll('[data-horario]').forEach(botao=>botao.addEventListener('click',()=>{document.querySelectorAll('[data-horario]').forEach(opcao=>opcao.classList.remove('ativa'));botao.classList.add('ativa');horarioSelecionado=botao.dataset.horario;document.getElementById('horario-resumido').textContent=horarioSelecionado}))
}

function abrirAgendamento(servico=null){
  const ativos=servicosAtivos();
  if(!ativos.length){mostrarAviso('Nenhum serviço disponível no momento');return}
  servicoSelecionado=servico||ativos[0];
  etapaAtual=1;
  dataSelecionada=null;
  horarioSelecionado=null;

  document.getElementById('resumo-agendamento').innerHTML=`<div class="detalhe-resumo"><h3>${servicoSelecionado.nome}</h3><p>Aureus · Atendimento exclusivo</p><div><span>Prazo estimado</span><strong id="prazo-resumido">${servicoSelecionado.prazo}</strong></div><div><span>Data</span><strong id="data-resumida">-</strong></div><div><span>Horário</span><strong id="horario-resumido">-</strong></div></div>`;
  document.getElementById('opcoes-servico').innerHTML=ativos.map(opcao=>`<button class="opcao-servico ${opcao.id===servicoSelecionado.id?'ativa':''}" data-servico="${opcao.id}"><div><strong>${opcao.nome}</strong><small>${opcao.duracao} min · ${opcao.prazo}</small></div><strong>${opcao.preco}</strong></button>`).join('');
  document.querySelectorAll('[data-servico]').forEach(botao=>botao.addEventListener('click',()=>{document.querySelectorAll('[data-servico]').forEach(opcao=>opcao.classList.remove('ativa'));botao.classList.add('ativa');servicoSelecionado=encontrarServico(botao.dataset.servico);document.querySelector('#resumo-agendamento h3').textContent=servicoSelecionado.nome;document.getElementById('prazo-resumido').textContent=servicoSelecionado.prazo}));

  const entradaData=document.getElementById('entrada-data');
  const hoje=new Date();
  const limite=new Date();
  limite.setFullYear(limite.getFullYear()+2);
  entradaData.min=hoje.toISOString().slice(0,10);
  entradaData.max=limite.toISOString().slice(0,10);
  entradaData.value='';
  entradaData.onchange=()=>{
    dataSelecionada=entradaData.value;
    horarioSelecionado=null;
    const dataFormatada=new Date(`${dataSelecionada}T12:00:00`).toLocaleDateString('pt-BR',{day:'2-digit',month:'2-digit',year:'numeric'});
    document.getElementById('data-resumida').textContent=dataFormatada;
    document.getElementById('horario-resumido').textContent='-';
    atualizarHorarios();
  };
  atualizarHorarios();
  definirEtapa(1);
  abrirModal('modal-agendamento');
}

function definirEtapa(etapa){
  etapaAtual=etapa;
  document.querySelectorAll('.etapa-agendamento').forEach(secao=>secao.classList.toggle('ativa',Number(secao.dataset.etapa)===etapa));
  document.querySelectorAll('.progresso-agendamento span').forEach((indicador,indice)=>indicador.classList.toggle('ativo',indice<etapa));
  document.getElementById('voltar-agendamento').disabled=etapa===1;
  document.getElementById('avancar-agendamento').textContent=etapa===3?'Confirmar agendamento':'Continuar';
}

function limitarEnvios(){
  const agora=Date.now();
  const envios=lerLocal(chaveEnvios,[]).filter(tempo=>agora-tempo<60000);
  if(envios.length>=5)return false;
  envios.push(agora);
  salvarLocal(chaveEnvios,envios);
  return true;
}

function confirmarAgendamento(){
  if(!limitarEnvios()){mostrarAviso('Muitas tentativas. Aguarde um minuto.');return}
  const formulario=document.getElementById('formulario-confirmacao');
  if(formulario.elements.empresa.value){mostrarAviso('Envio não permitido');return}
  if(!formulario.checkValidity()){formulario.reportValidity();return}
  if(horarioOcupado(dataSelecionada,horarioSelecionado)){mostrarAviso('Este horário acabou de ser reservado. Escolha outro.');atualizarHorarios();return}
  const dados=new FormData(formulario);
  reservasAureus.push({id:`reserva-${Date.now()}`,cliente:dados.get('nome-cliente').trim(),email:dados.get('email-cliente').trim(),telefone:dados.get('telefone-cliente').trim(),mensagem:dados.get('mensagem-cliente')?.trim()||'',servico:servicoSelecionado.nome,data:dataSelecionada,hora:horarioSelecionado,estado:'Pendente',motivoCancelamento:''});
  salvarLocal(chaveReservas,reservasAureus);
  fecharModal(document.getElementById('modal-agendamento'));
  formulario.reset();
  mostrarAviso(`Solicitação registrada para ${dataSelecionada} às ${horarioSelecionado}`);
}

function renderizarPainel(){

  aplicacao.innerHTML=`<section class="painel-administrativo"><div class="conteiner"><div class="cabecalho-painel-aureus"><div><span class="chave">Painel administrativo Aureus</span><h1>Gerenciamento local</h1></div><button class="botao botao-secundario" id="novo-servico">Novo serviço</button></div><div class="grade-indicadores-painel"><div><span>Total</span><strong>${reservasAureus.length}</strong></div><div><span>Confirmados</span><strong>${reservasAureus.filter(r=>r.estado==='Confirmado').length}</strong></div><div><span>Pendentes</span><strong>${reservasAureus.filter(r=>r.estado==='Pendente').length}</strong></div></div><div class="painel-botoes"><button class="botao botao-secundario" id="exportar-reservas">Exportar reservas</button></div><table class="tabela-reservas"><thead><tr><th>Cliente</th><th>Contato</th><th>Serviço</th><th>Data</th><th>Status</th><th>Ações</th></tr></thead><tbody>${reservasAureus.map(reserva=>`<tr><td><strong>${escapeHTML(reserva.cliente)}</strong></td><td><small>${escapeHTML(reserva.email)}</small><br><a class="link-whatsapp" href="https://wa.me/55${String(reserva.telefone).replace(/\D/g,'')}" target="_blank" rel="noopener">WhatsApp: ${escapeHTML(reserva.telefone)}</a></td><td>${escapeHTML(reserva.servico)}${reserva.mensagem?`<br><button class="botao-mensagem" data-mensagem="${reserva.id}">Mostrar mensagem do cliente</button>`:''}</td><td>${reserva.data}<br><small>${reserva.hora}</small></td><td><span class="estado-reserva estado-${reserva.estado.toLowerCase().replaceAll(' ', '-')}">${reserva.estado}</span>${reserva.motivoCancelamento?`<br><small class="motivo-cancelamento">Motivo: ${escapeHTML(reserva.motivoCancelamento)}</small>`:''}</td><td><button class="acao-tabela" data-confirmar="${reserva.id}" title="Confirmar">✓</button><button class="acao-tabela" data-reagendar="${reserva.id}" title="Reagendar">↻</button><button class="acao-tabela" data-cancelar="${reserva.id}" title="Cancelar">×</button></td></tr>`).join('')}</tbody></table></div></section>`;
  document.querySelectorAll('[data-confirmar]').forEach(botao=>botao.addEventListener('click',()=>atualizarReserva(botao.dataset.confirmar,'Confirmado')));
  document.querySelectorAll('[data-cancelar]').forEach(botao=>botao.addEventListener('click',()=>cancelarReserva(botao.dataset.cancelar)));
  document.querySelectorAll('[data-mensagem]').forEach(botao=>botao.addEventListener('click',()=>mostrarMensagemCliente(botao.dataset.mensagem)));
  document.querySelectorAll('[data-reagendar]').forEach(botao=>botao.addEventListener('click',()=>reagendarReserva(botao.dataset.reagendar)));
  document.getElementById('novo-servico').addEventListener('click',adicionarServico);
  document.getElementById('exportar-reservas').addEventListener('click',exportarReservas);
}

function escapeHTML(valor){return String(valor).replace(/[&<>'"]/g,caractere=>({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[caractere]))}

function atualizarReserva(id,estado){const reserva=reservasAureus.find(item=>item.id===id);if(!reserva)return;reserva.estado=estado;salvarLocal(chaveReservas,reservasAureus);renderizarPainel();mostrarAviso(`Reserva atualizada: ${estado}`)}

let reservaEmCancelamento=null;

function cancelarReserva(id){
  const reserva=reservasAureus.find(item=>item.id===id);
  if(!reserva)return;
  reservaEmCancelamento=reserva;
  document.getElementById('motivo-cancelamento').value=reserva.motivoCancelamento||'';
  abrirModal('modal-cancelamento');
}

function mostrarMensagemCliente(id){
  const reserva=reservasAureus.find(item=>item.id===id);
  if(!reserva)return;
  alert(`Mensagem de ${reserva.cliente}:\n\n${reserva.mensagem||'Nenhuma mensagem informada.'}`);
}

function reagendarReserva(id){
  const reserva=reservasAureus.find(item=>item.id===id);
  if(!reserva)return;
  const horarios=['09:00','09:30','10:30','11:00','14:00','14:30','15:30','16:30'];
  const horariosLivres=horarios.filter(hora=>!horarioOcupado(reserva.data,hora)||hora===reserva.hora);
  if(!horariosLivres.length){mostrarAviso('Não há horário livre nesta data');return}
  const proximo=horariosLivres.find(hora=>hora!==reserva.hora)||horariosLivres[0];
  reserva.hora=proximo;
  reserva.estado='Reagendamento solicitado';
  salvarLocal(chaveReservas,reservasAureus);
  renderizarPainel();
  mostrarAviso(`Reserva movida para ${proximo}`);
}

function adicionarServico(){
  const nome=prompt('Nome do novo serviço Aureus');
  if(!nome?.trim())return;
  const descricao=prompt('Descrição curta do serviço')||'Serviço administrado pela Aureus.';
  servicosAureus.push({id:`servico-${Date.now()}`,nome:nome.trim(),descricao,categoria:'Serviços Aureus',duracao:60,prazo:'Prazo definido pela Aureus',preco:'Sob consulta',imagem:'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=900&h=600&fit=crop',ativo:true});
  salvarLocal(chaveServicos,servicosAureus);
  renderizarPainel();
  mostrarAviso('Serviço cadastrado');
}

function exportarReservas(){
  const linhas=['Cliente,E-mail,Telefone,Serviço,Mensagem,Data,Horário,Status,Motivo',...reservasAureus.map(r=>[r.cliente,r.email,r.telefone,r.servico,r.mensagem||'',r.data,r.hora,r.estado,r.motivoCancelamento||''].map(valor=>`"${String(valor).replaceAll('"','""')}"`).join(','))];
  const arquivo=new Blob([linhas.join('\n')],{type:'text/csv;charset=utf-8'});
  const url=URL.createObjectURL(arquivo);
  const link=document.createElement('a');link.href=url;link.download='reservas-aureus.csv';link.click();URL.revokeObjectURL(url);
}

document.querySelectorAll('[data-visao]').forEach(botao=>botao.addEventListener('click',()=>navegar(botao.dataset.visao)));
document.querySelectorAll('[data-fechar]').forEach(botao=>botao.addEventListener('click',()=>fecharModal(document.getElementById(botao.dataset.fechar))));
document.querySelectorAll('.fundo-modal').forEach(fundo=>fundo.addEventListener('click',evento=>{if(evento.target===fundo)fecharModal(fundo)}));
document.getElementById('botao-agendar-cabecalho').addEventListener('click',()=>abrirAgendamento());
document.getElementById('botao-entrar').addEventListener('click',()=>{if(modoAdministrativo)renderizarPainel();else abrirModal('modal-autenticacao')});
document.getElementById('alternar-menu').addEventListener('click',evento=>{const menu=document.getElementById('menu-principal');menu.classList.toggle('aberto');evento.currentTarget.setAttribute('aria-expanded',menu.classList.contains('aberto'))});

document.getElementById('confirmar-cancelamento').addEventListener('click',()=>{
  const motivo=document.getElementById('motivo-cancelamento').value.trim();
  if(!motivo){mostrarAviso('O motivo do cancelamento é obrigatório');return}
  if(!reservaEmCancelamento)return;
  reservaEmCancelamento.estado='Cancelado';
  reservaEmCancelamento.motivoCancelamento=motivo;
  salvarLocal(chaveReservas,reservasAureus);
  fecharModal(document.getElementById('modal-cancelamento'));
  renderizarPainel();
  mostrarAviso('Solicitação cancelada com motivo');
});

document.getElementById('formulario-autenticacao').addEventListener('submit',evento=>{evento.preventDefault();const dados=new FormData(evento.currentTarget);const email=String(dados.get('email')).trim().toLowerCase();const agora=Date.now();const registro=lerLocal(chaveTentativas,{tentativas:0,bloqueadoAte:0});if(registro.bloqueadoAte>agora){const segundos=Math.ceil((registro.bloqueadoAte-agora)/1000);mostrarAviso(`Acesso temporariamente bloqueado por ${segundos} segundos`);return}if(email==='demo@aureussoftware.example'&&dados.get('senha')==='AureusDemo#2026'){modoAdministrativo=true;salvarLocal(chaveTentativas,{tentativas:0,bloqueadoAte:0});document.getElementById('botao-entrar').textContent='Área Aureus';fecharModal(document.getElementById('modal-autenticacao'));renderizarPainel();mostrarAviso('Painel administrativo aberto')}else{const tentativas=(Number(registro.tentativas)||0)+1;const bloqueadoAte=tentativas>=5?agora+300000:0;salvarLocal(chaveTentativas,{tentativas,bloqueadoAte});mostrarAviso(bloqueadoAte?'Muitas tentativas. Aguarde cinco minutos.':'Acesso restrito à conta profissional Aureus')}});

const campoMensagem=document.querySelector('[name="mensagem-cliente"]');
if(campoMensagem){const contador=document.getElementById('contador-mensagem');campoMensagem.addEventListener('input',()=>contador.textContent=campoMensagem.value.length)}

function vincularConsulta(){
  document.getElementById('formulario-consulta')?.addEventListener('submit',evento=>{
  evento.preventDefault();
  const dados=new FormData(evento.currentTarget);
  const identificador=String(dados.get('identificador')).trim().toLowerCase().replace(/\D/g,'');
  const textoOriginal=String(dados.get('identificador')).trim().toLowerCase();
  const encontradas=reservasAureus.filter(reserva=>{
    const telefone=reserva.telefone.replace(/\D/g,'');
    return reserva.email.toLowerCase()===textoOriginal||telefone===identificador;
  });
  const resultado=document.getElementById('resultado-consulta');
  if(!encontradas.length){resultado.innerHTML=`<p>Nenhuma solicitação encontrada para este identificador.</p><a class="botao botao-secundario" href="mailto:aureussoftware.dev@gmail.com">Enviar solicitação por e-mail</a><a class="botao botao-secundario" href="https://wa.me/5531993073014" target="_blank" rel="noopener">WhatsApp: (31) 99307-3014</a>`;return}
  resultado.innerHTML=encontradas.map(reserva=>`<article class="cartao-status"><div><span>Solicitação</span><strong>${escapeHTML(reserva.servico)}</strong></div><div><span>Status</span><strong class="estado-reserva estado-${reserva.estado.toLowerCase().replaceAll(' ','-')}">${reserva.estado}</strong></div><div><span>Data</span><strong>${reserva.data} às ${reserva.hora}</strong></div>${reserva.estado==='Cancelado'&&reserva.motivoCancelamento?`<div class="motivo-consulta"><span>Motivo do cancelamento</span><p>${escapeHTML(reserva.motivoCancelamento)}</p></div>`:''}</article>`).join('');
  });
}

document.getElementById('voltar-agendamento').addEventListener('click',()=>{if(etapaAtual>1)definirEtapa(etapaAtual-1)});
document.getElementById('avancar-agendamento').addEventListener('click',()=>{if(etapaAtual===1){definirEtapa(2);return}if(etapaAtual===2&&(!dataSelecionada||!horarioSelecionado)){mostrarAviso('Selecione uma data e um horário disponível');return}if(etapaAtual===2){definirEtapa(3);return}confirmarAgendamento()});

vincularConsulta();
renderizarServicosInicio();
vincularNavegacao();
vincularBotoesInicio();
})();
