
let pesquisar = document.getElementById("pesquisar");

let resultados = document.getElementById("resultados");




function buscarMusica() {

   
    let texto = pesquisar.value.trim();

   
    if (texto === "") {

        resultados.style.display = "none";

        resultados.innerHTML = "";

        return;
    }

    
    resultados.style.display = "block";

    
    resultados.innerHTML = "";


    
    let titulo = document.createElement("h2");

    titulo.textContent = "Resultados para: " + texto;

    resultados.append(titulo);


   

    let item = document.createElement("div");

    item.classList.add("resultado-item");


    

    let icone = document.createElement("i");

    icone.classList.add("fa-solid", "fa-music");


   

    let conteudo = document.createElement("div");


   

    let nome = document.createElement("h3");

    nome.textContent = texto;


   

    let descricao = document.createElement("p");

    descricao.textContent = "Resultado da pesquisa";




    conteudo.append(nome);

    conteudo.append(descricao);

    item.append(icone);

    item.append(conteudo);

    resultados.append(item);

}




pesquisar.addEventListener("keydown", function(event) {

    if (event.key === "Enter") {

        buscarMusica();

    }

});




pesquisar.addEventListener("input", function() {

    if (pesquisar.value.trim() === "") {

        resultados.style.display = "none";

        resultados.innerHTML = "";

    }

});

