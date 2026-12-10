
const resultados = document.querySelector("#favoritos");
const mensagem = document.querySelector("#mensagem");

// RECUPERAR FAVORITOS
const musicas = JSON.parse(
    localStorage.getItem("favoritos")
) || [];

// MOSTRAR MÚSICAS
musicas.forEach(musica => {

    const card = document.createElement("div");

    const titulo = document.createElement("h3");
    titulo.textContent = musica.titulo;

    const player = document.createElement("audio");

    player.controls = true;
    player.preload = "none";

    const caminhoArquivo = musica.arquivo
        .split("/")
        .map(parte => encodeURIComponent(parte))
        .join("/");

    player.src =
        `https://archive.org/download/${encodeURIComponent(musica.identificador)}/${caminhoArquivo}`;

    // BOTÃO REMOVER
    const remover = document.createElement("button");

    remover.textContent = "Remover dos favoritos";

    remover.addEventListener("click", () => {

        const favoritos = JSON.parse(
            localStorage.getItem("favoritos")
        ) || [];

        const atualizados = favoritos.filter(m =>
            !(m.identificador === musica.identificador &&
              m.arquivo === musica.arquivo)
        );

        localStorage.setItem(
            "favoritos",
            JSON.stringify(atualizados)
        );

        card.remove();

        if (atualizados.length === 0) {
            mensagem.textContent = "Você não tem músicas favoritas.";
        }

    });

    card.appendChild(titulo);
    card.appendChild(player);
    card.appendChild(remover);

    resultados.appendChild(card);

});

// VERIFICAR SE EXISTEM FAVORITOS
if (musicas.length === 0) {
    mensagem.textContent = "Você ainda não tem músicas favoritas.";
}
