
const input = document.querySelector("#pesquisa");
const resultados = document.querySelector("#resultados");
const botao = document.querySelector("#buscar");
const mensagem = document.querySelector("#mensagem");
const carregarMais = document.querySelector("#carregarMais");

const LIMITE = 10;

let paginaAtual = 1;
let carregando = false;
let pesquisaAtual = "";
let acabouPesquisa = false;
let totalEncontrado = 0;

let idPesquisaAtual = 0;



async function pesquisarMusicas(termo, carregar = false) {

    if (carregar && (carregando || acabouPesquisa)) {
        return;
    }

    if (!termo.trim()) {
        mensagem.textContent = "Digite o nome de uma música.";
        return;
    }

   
    if (!carregar) {

        idPesquisaAtual++;

        paginaAtual = 1;
        totalEncontrado = 0;
        acabouPesquisa = false;
        pesquisaAtual = termo.trim();

        resultados.innerHTML = "";
        carregarMais.hidden = true;

        carregando = false;
    }

    const idAtual = idPesquisaAtual;

    carregando = true;

    botao.disabled = true;
    carregarMais.disabled = true;

    mensagem.textContent = "Pesquisando músicas...";

    try {

        
        const parametros = new URLSearchParams();

        const termoSeguro = pesquisaAtual
            .replace(/\\/g, "\\\\")
            .replace(/"/g, '\\"');

        parametros.append(
            "q",
            `mediatype:audio AND title:"${termoSeguro}"`
        );

        parametros.append("fl[]", "identifier");
        parametros.append("fl[]", "title");
        parametros.append("rows", LIMITE);
        parametros.append("page", paginaAtual);
        parametros.append("output", "json");

        const resposta = await fetch(
            `https://archive.org/advancedsearch.php?${parametros}`
        );

        if (!resposta.ok) {
            throw new Error("Erro na pesquisa.");
        }

        const dados = await resposta.json();

        if (idAtual !== idPesquisaAtual) return;

        const musicas = dados.response.docs;

        totalEncontrado = dados.response.numFound;

        if (musicas.length === 0) {

            throw new Error("Erro na pesquisa.");
            acabouPesquisa = true;

            mensagem.textContent = resultados.children.length
                ? "Você chegou ao final dos resultados."
                : "Nenhuma música encontrada.";

            return;
        }

        
        const musicasComAudio = await Promise.all(

            musicas.map(async (musica) => {

                try {

                    const respostaMetadata = await fetch(
                        `https://archive.org/metadata/${encodeURIComponent(musica.identifier)}`
                    );

                    if (!respostaMetadata.ok) return null;

                    const metadata = await respostaMetadata.json();

                    const arquivos = metadata.files || [];

                    // LOCALIZAR UM ARQUIVO DE ÁUDIO
                    const arquivoAudio = arquivos.find(arquivo => {

                        return /\.(mp3|ogg|m4a|wav|flac)$/i.test(arquivo.name)
                            && arquivo.private !== true
                            && arquivo.private !== "true";

                    });

                    if (!arquivoAudio) return null;

                    return {
                        titulo: musica.title,
                        identificador: musica.identifier,
                        arquivo: arquivoAudio.name
                    };

                } catch (erro) {

                    console.error("Erro nos metadados:", erro);

                    return null;

                }

            })

        );

        if (idAtual !== idPesquisaAtual) return;

        
        let quantidadeAdicionada = 0;

        musicasComAudio.forEach(musica => {

            if (!musica) return;

            const card = document.createElement("div");
            card.classList.add("musica");

            const titulo = document.createElement("h3");

            titulo.textContent =
                musica.titulo || "Áudio sem título";

            const player = document.createElement("audio");

            player.controls = true;
            player.preload = "none";

            const caminhoArquivo = musica.arquivo
                .split("/")
                .map(parte => encodeURIComponent(parte))
                .join("/");

            player.src =
                `https://archive.org/download/${encodeURIComponent(musica.identificador)}/${caminhoArquivo}`;

            const origem = document.createElement("p");

            origem.classList.add("origem");
            origem.textContent = "Internet Archive";
const favorito = document.createElement("button");

favorito.textContent = "❤️ Favoritar";

favorito.addEventListener("click", () => {

    const favoritos = JSON.parse(
        localStorage.getItem("favoritos")
    ) || [];

    const jaExiste = favoritos.some(m => 
        m.identificador === musica.identificador &&
        m.arquivo === musica.arquivo
    );

    if (jaExiste) {
        mensagem.textContent = "Essa música já está nos favoritos.";
        return;
    }

    favoritos.push({
        titulo: musica.titulo,
        identificador: musica.identificador,
        arquivo: musica.arquivo
    });

    localStorage.setItem(
        "favoritos",
        JSON.stringify(favoritos)
    );

    mensagem.textContent = "Música adicionada aos favoritos!";
});

card.appendChild(titulo);
card.appendChild(player);
card.appendChild(origem);
card.appendChild(favorito);

resultados.appendChild(card);
            quantidadeAdicionada++;

        });

        
        paginaAtual++;

        acabouPesquisa =
            paginaAtual > Math.ceil(totalEncontrado / LIMITE);

        if (quantidadeAdicionada === 0 && !acabouPesquisa) {

            mensagem.textContent =
                "Nenhum áudio compatível nesta página. Continue para procurar mais.";

        } else if (acabouPesquisa) {

            mensagem.textContent =
                resultados.children.length
                    ? "Fim dos resultados."
                    : "Nenhum arquivo de áudio compatível encontrado.";

        } else {

            mensagem.textContent =
                `${resultados.children.length} áudios encontrados. Continue explorando.`;

        }

        carregarMais.hidden = acabouPesquisa;

    } catch (erro) {

        if (idAtual !== idPesquisaAtual) return;

        console.error(erro);

        mensagem.textContent =
            "Erro ao pesquisar. Tente novamente.";

    } finally {

       
        if (idAtual === idPesquisaAtual) {

            carregando = false;

            botao.disabled = false;
            carregarMais.disabled = false;

        }

    }

}



botao.addEventListener("click", () => {

    pesquisarMusicas(input.value);

});



input.addEventListener("keydown", evento => {

    if (evento.key === "Enter") {

        pesquisarMusicas(input.value);

    }

});



carregarMais.addEventListener("click", () => {

    pesquisarMusicas(pesquisaAtual, true);

});



window.addEventListener("scroll", () => {

    const chegouAoFinal =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 300;

    if (
        chegouAoFinal &&
        pesquisaAtual &&
        !carregando &&
        !acabouPesquisa
    ) {

        pesquisarMusicas(pesquisaAtual, true);

    }

});
