// ADMIN USER FIXO
const adminUser = { username: "admin", password: "1234" };

// LocalStorage Cardápio
function getCardapio() {
  const data = localStorage.getItem("cardapio");
  if (!data) {
    const inicial = [
      { nome: "Arroz branco", descricao: "Delicioso arroz branco soltinho.", imagem: "https://tse2.mm.bing.net/th/id/OIP.azVh2rfD2mTaCR3Q9bR23QHaEt?r=0&rs=1&pid=ImgDetMain&o=7&rm=3", categoria: "Vegetariano" }
    ];
    localStorage.setItem("cardapio", JSON.stringify(inicial));
    return inicial;
  } else { return JSON.parse(data) || []; }
}

function saveCardapio(cardapio) { localStorage.setItem("cardapio", JSON.stringify(cardapio)); }

// LocalStorage Categorias
function getCategorias() {
  const data = localStorage.getItem("categorias");
  if (!data) {
    const inicial = ["Carnes","Massas","Vegetariano"];
    localStorage.setItem("categorias", JSON.stringify(inicial));
    return inicial;
  } else { return JSON.parse(data) || []; }
}

function saveCategorias(cats) { localStorage.setItem("categorias", JSON.stringify(cats)); }

// ======================
// SITE PRINCIPAL
// ======================
function renderCardapio() {
  const menuList = document.getElementById("menu-list");
  if (!menuList) return;

  menuList.innerHTML = "";
  const cardapio = getCardapio();

  const search = document.getElementById("search")?.value.toLowerCase() || "";
  const categoria = document.getElementById("categoria-filter")?.value || "all";

  const filtrados = cardapio.filter(item => item.nome.toLowerCase().includes(search) && (categoria==="all" || item.categoria===categoria));

  filtrados.forEach(item => {
    const li = document.createElement("li");
    li.innerHTML = `<img src="${item.imagem}" alt="${item.nome}" /><div class="item-info"><h3>${item.nome}</h3><p>${item.descricao}</p></div>`;
    li.addEventListener("click", () => openModal(item));
    menuList.appendChild(li);
  });
  atualizarFiltroCategorias();
}

function atualizarFiltroCategorias() {
  const filter = document.getElementById("categoria-filter");
  const cats = getCategorias();
  filter.innerHTML = '<option value="all">Todas as categorias</option>';
  cats.forEach(c => { const opt = document.createElement("option"); opt.value = c; opt.textContent = c; filter.appendChild(opt); });
}

function openModal(item){
  document.getElementById("modal-img").src=item.imagem;
  document.getElementById("modal-title").textContent=item.nome;
  document.getElementById("modal-desc").textContent=item.descricao;
  document.getElementById("modal").classList.remove("hidden");
}
document.getElementById("close-modal")?.addEventListener("click",()=>{document.getElementById("modal").classList.add("hidden");});
document.getElementById("search")?.addEventListener("input",renderCardapio);
document.getElementById("categoria-filter")?.addEventListener("change",renderCardapio);

// ======================
// ADMIN
// ======================
function login() {
  const user = document.getElementById("username").value.trim();
  const pass = document.getElementById("password").value.trim();
  const errorMsg = document.getElementById("login-error");
  if (user===adminUser.username && pass===adminUser.password) { errorMsg.textContent=""; showAdminPanel(); }
  else { errorMsg.textContent="Usuário ou senha inválidos."; }
}

function showAdminPanel() {
  document.getElementById("login-form").classList.add("hidden");
  document.getElementById("admin-panel").classList.remove("hidden");
  renderCategorias();
  renderAdminList();
}

function renderCategorias() {
  const ul = document.getElementById("listaCategorias");
  const select = document.getElementById("categoriaProduto");
  const cats = getCategorias();
  ul.innerHTML=""; select.innerHTML='<option value="">Selecione a categoria</option>';
  cats.forEach((cat,index)=>{
    const li=document.createElement("li");
    li.textContent=cat;
    const btnEditar=document.createElement("button");
    btnEditar.textContent="Editar";
    btnEditar.onclick=()=>editarCategoria(index);
    const btnExcluir=document.createElement("button");
    btnExcluir.textContent="Excluir";
    btnExcluir.onclick=()=>excluirCategoria(index);
    li.appendChild(btnEditar);
    li.appendChild(btnExcluir);
    ul.appendChild(li);
    const opt=document.createElement("option"); opt.value=cat; opt.textContent=cat; select.appendChild(opt);
  });
}

function adicionarCategoria(){
  const input=document.getElementById("novaCategoria");
  const val=input.value.trim();
  if(val && !getCategorias().includes(val)){
    const cats=getCategorias(); cats.push(val); saveCategorias(cats); input.value=""; renderCategorias(); renderCardapio();
  } else alert("Categoria inválida ou já existe.");
}

function editarCategoria(index){
  const cats=getCategorias();
  const novo=prompt("Novo nome da categoria:",cats[index]);
  if(novo && !cats.includes(novo)){ cats[index]=novo; saveCategorias(cats); renderCategorias(); renderCardapio(); }
}

function excluirCategoria(index){
  if(confirm("Deseja excluir esta categoria?")){
    let cats=getCategorias();
    const catExcluida=cats[index];
    cats.splice(index,1); saveCategorias(cats);
    const cardapio=getCardapio().map(p=>{ if(p.categoria===catExcluida) p.categoria=""; return p; });
    saveCardapio(cardapio);
    renderCategorias(); renderAdminList(); renderCardapio();
  }
}

// Cardápio
function renderAdminList(){
  const list=document.getElementById("edit-menu-list");
  if(!list) return;
  list.innerHTML="";
  getCardapio().forEach((item,index)=>{
    const li=document.createElement("li");
    li.innerHTML=`${item.nome} <em style="color: gray; font-size: 0.9rem;">(${item.categoria||"Sem categoria"})</em> 
      <button onclick="editarProduto(${index})">Editar</button>
      <button onclick="removeMenuItem(${index})">Remover</button>`;
    list.appendChild(li);
  });
}

function addMenuItem(){
  const nome=document.getElementById("new-name").value.trim();
  const desc=document.getElementById("new-desc").value.trim();
  const img=document.getElementById("new-img").value.trim();
  const cat=document.getElementById("categoriaProduto").value;
  const msg=document.getElementById("save-msg");
  if(!nome||!desc||!img){ msg.style.color="#d9534f"; msg.textContent="Preencha todos os campos."; return; }
  const cardapio=getCardapio();
  cardapio.push({nome,descricao:desc,imagem:img,categoria:cat});
  saveCardapio(cardapio);
  document.getElementById("new-name").value="";
  document.getElementById("new-desc").value="";
  document.getElementById("new-img").value="";
  document.getElementById("categoriaProduto").value="";
  msg.style.color="#28a745"; msg.textContent="Item adicionado!";
  renderAdminList(); renderCardapio();
}

function removeMenuItem(index){
  const cardapio=getCardapio(); cardapio.splice(index,1); saveCardapio(cardapio); renderAdminList(); renderCardapio();
}

function editarProduto(index){
  const cardapio=getCardapio(); const p=cardapio[index];
  const nome=prompt("Nome:",p.nome)||p.nome;
  const desc=prompt("Descrição:",p.descricao)||p.descricao;
  const img=prompt("URL da imagem:",p.imagem)||p.imagem;
  const cat=prompt("Categoria:",p.categoria)||p.categoria;
  cardapio[index]={nome,descricao:desc,imagem:img,categoria:cat};
  saveCardapio(cardapio); renderAdminList(); renderCardapio();
}

// Forçar painel admin escondido imediatamente para evitar flash visual
document.getElementById("admin-panel")?.classList.add("hidden");

// Inicializa
document.addEventListener("DOMContentLoaded",()=>{ renderCardapio(); });
