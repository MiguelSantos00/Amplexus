const perguntas = document.querySelectorAll('.FAQ li');

perguntas.forEach(pergunta => {
    pergunta.addEventListener('click', () => {
        const resposta = pergunta.querySelector('p');
        const icon = pergunta.querySelector('i');

        // toggle an "open" class on the <li>
        pergunta.classList.toggle('open');

        const isOpen = pergunta.classList.contains('open');

        // show/hide the answer (keep this simple — CSS can also handle it)
        if (resposta) resposta.style.display = isOpen ? 'block' : 'none';

        // rotate the icon 180deg when open, or reset when closed
        if (icon) icon.style.transform = isOpen ? 'rotate(180deg)' : 'rotate(0deg)';
    });
});
