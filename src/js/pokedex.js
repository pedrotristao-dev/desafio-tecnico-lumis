const pokemonList = document.getElementById('pokemon-list');
const statusDiv = document.getElementById('status');
const searchInput = document.getElementById('search-input');
const prevBtn = document.getElementById('prev');
const nextBtn = document.getElementById('next');
const pageInfo = document.getElementById('page-info');
const paginationContainer = document.getElementById('pagination');

let currentPage = 1;
const limit = 18;
let totalPokemons = 0;

function formatID(id) {
    return '#' + id.toString().padStart(3, '0');
}

async function fetchPokemons(limit = 18, offset = 0) {
    try {
        statusDiv.textContent = 'Carregando...';
        const res = await fetch(`https://pokeapi.co/api/v2/pokemon?limit=${limit}&offset=${offset}`);
        const data = await res.json();
        totalPokemons = data.count;
        return data.results;
    } catch (err) {
        statusDiv.textContent = 'Erro ao carregar Pokémon';
        console.error(err);
        return [];
    }
}

async function fetchPokemonDetails(url) {
    const res = await fetch(url);
    return res.json();
}

async function fetchEvolutions(id) {
    try {
        const speciesRes = await fetch(`https://pokeapi.co/api/v2/pokemon-species/${id}/`);
        if (!speciesRes.ok) throw new Error();

        const speciesData = await speciesRes.json();
        const evoRes = await fetch(speciesData.evolution_chain.url);
        const evoData = await evoRes.json();

        const evolutions = [];
        let current = evoData.chain;

        do {
            evolutions.push(current.species.name);
            current = current.evolves_to[0];
        } while (current);

        return evolutions.join(' → ');
    } catch {
        return 'Não disponível';
    }
}

const typeColors = {
    grass: '#78C850',
    fire: '#F08030',
    water: '#6890F0',
    bug: '#A8B820',
    normal: '#A8A878',
    electric: '#F8D030',
    poison: '#A040A0',
    fairy: '#EE99AC',
    fighting: '#C03028',
    psychic: '#F85888',
    rock: '#B8A038',
    ground: '#E0C068',
    ghost: '#705898',
    steel: '#B8B8D0',
    ice: '#98D8D8',
    dragon: '#7038F8',
    dark: '#705848',
    flying: '#A890F0'
};


// Card Pokemon
async function createPokemonCard(pokemon) {
    const data = await fetchPokemonDetails(pokemon.url);
    const evolutions = await fetchEvolutions(data.id);

    const card = document.createElement('div');
    card.classList.add('pokemon-card');

    card.innerHTML = `
        <div class="pokemon-card__inner">
            <div class="card-front">
                <div class="pokemon-type-container">
                    <p class="pokemon-type"></p>
                    <p class="pokemon-id">${formatID(data.id)}</p>
                </div>
                <img
                    class="pokemon-img"
                    src="${data.sprites.other['official-artwork'].front_default}"
                    alt="${data.name}"
                >
                <h3 class="pokemon-name">${data.name}</h3>
            </div>

            <div class="card-back">
                <img
                    class="pokemon-img-back"
                    src="${data.sprites.other.dream_world.front_default || data.sprites.back_default || data.sprites.front_default}"
                    alt="${data.name}"
                >
                <ul class="pokemon-stats">
                    ${data.stats
                        .map(
                            stat =>
                                `<li><span>${stat.stat.name.toUpperCase()}:</span> ${stat.base_stat}</li>`
                        )
                        .join('')}
                </ul>
                <p>WEIGHT: <span>${data.weight / 10} kg</span></p>
                <p>HEIGHT: <span>${data.height / 10} m</span></p>
                <p class="evolutions">EVOLUTIONS: <span>${evolutions}</span></p>
            </div>
        </div>
    `;

    const typeElement = card.querySelector('.pokemon-type');
    typeElement.innerHTML = data.types
        .map((t, i) => {
            const color = typeColors[t.type.name] || '#000';
            return `<span style="color:${color}">${t.type.name}</span>${i < data.types.length - 1 ? ' / ' : ''}`;
        })
        .join('');

    return card;
}

async function renderPokemons(pokemons) {
    pokemonList.innerHTML = '';

    if (!pokemons.length) {
        statusDiv.textContent = 'Nenhum Pokémon encontrado';
        return;
    }

    statusDiv.textContent = '';

    for (const pokemon of pokemons) {
        const card = await createPokemonCard(pokemon);
        pokemonList.appendChild(card);
    }

    setTimeout(enableMobileSlick, 0);
}

// Paginação
function totalPages() {
    return Math.ceil(totalPokemons / limit);
}

function updatePagination() {
    pageInfo.innerHTML('');

    const startPage = Math.max(1, currentPage - 1);
    const endPage = Math.min(totalPages(), startPage + 2);

    for (let i = startPage; i <= endPage; i++) {
        const span = document.createElement('span');
        span.textContent = i;

        if (i === currentPage) span.classList.add('active-page');

        span.addEventListener('click', () => {
            currentPage = i;
            loadPokemons(currentPage);
        });

        pageInfo.appendChild(span);
    }

    prevBtn.disabled = currentPage === 1;
    nextBtn.disabled = currentPage === totalPages();

    updateArrowStyles();
}

function updateArrowStyles() {
    const prevArrow = document.querySelector('.arrow-prev svg path');
    const nextArrow = document.querySelector('.arrow-next svg path');

    prevArrow.style.stroke = prevBtn.disabled ? '#757575' : '#1E1E1E';
    prevArrow.style.cursor = prevBtn.disabled ? 'not-allowed' : 'pointer';

    nextArrow.style.stroke = nextBtn.disabled ? '#757575' : '#1E1E1E';
    nextArrow.style.cursor = nextBtn.disabled ? 'not-allowed' : 'pointer';
}

async function loadPokemons(page = 1) {
    const offset = (page - 1) * limit;
    const pokemons = await fetchPokemons(limit, offset);

    renderPokemons(pokemons);
    updatePagination();

    paginationContainer.style.display = 'flex';
}

// Controles de paginação
prevBtn.addEventListener('click', () => {
    if (currentPage > 1) {
        currentPage--;
        loadPokemons(currentPage);
    }
});

nextBtn.addEventListener('click', () => {
    if (currentPage < totalPages()) {
        currentPage++;
        loadPokemons(currentPage);
    }
});

document.querySelector('.arrow-prev').addEventListener('click', () => prevBtn.click());
document.querySelector('.arrow-next').addEventListener('click', () => nextBtn.click());

// Lógica de busca
let searchTimeout;
searchInput.addEventListener('input', (e) => {
    clearTimeout(searchTimeout);

    const query = e.target.value.toLowerCase().trim();

    searchTimeout = setTimeout(async () => {
        if (query === '') {
            loadPokemons(currentPage);
            return;
        }

        paginationContainer.style.display = 'none';

        if (query.match(/^#?\d+$/)) {
            try {
                const id = query.replace('#', '');
                const res = await fetch(`https://pokeapi.co/api/v2/pokemon/${id}`);
                if (!res.ok) throw new Error();

                const data = await res.json();
                const card = await createPokemonCard({
                    name: data.name,
                    url: `https://pokeapi.co/api/v2/pokemon/${data.id}/`
                });

                pokemonList.innerHTML = '';
                pokemonList.appendChild(card);
                statusDiv.textContent = '';

                setTimeout(enableMobileSlick, 0);
                return;
            } catch {
                pokemonList.innerHTML = '';
                statusDiv.textContent = 'Pokémon não encontrado';
                return;
            }
        }
        if (Object.keys(typeColors).includes(query)) {
            try {
                const typeRes = await fetch(`https://pokeapi.co/api/v2/type/${query}`);
                if (!typeRes.ok) throw new Error();

                const typeData = await typeRes.json();

                const pokemons = typeData.pokemon
                    .map(p => ({
                        name: p.pokemon.name,
                        url: `https://pokeapi.co/api/v2/pokemon/${p.pokemon.name}/`
                    }));

                renderPokemons(pokemons);
                return;
            } catch {
                pokemonList.innerHTML = '';
                statusDiv.textContent = 'Tipo não encontrado';
                return;
            }
        }
        try {
            const res = await fetch('https://pokeapi.co/api/v2/pokemon?limit=100000&offset=0');
            const data = await res.json();

            const matched = data.results
                .filter(p => p.name.includes(query))
                .map(p => ({
                    name: p.name,
                    url: `https://pokeapi.co/api/v2/pokemon/${p.name}/`
                }));

            if (!matched.length) {
                pokemonList.innerHTML = '';
                statusDiv.textContent = 'Pokémon não encontrado';
                return;
            }

            renderPokemons(matched);
            statusDiv.textContent = '';
        } catch {
            pokemonList.innerHTML = '';
            statusDiv.textContent = 'Erro ao buscar Pokémon';
        }
    }, 500);
});

searchInput.addEventListener('search', () => {
    if (searchInput.value === '') {
        loadPokemons(currentPage);
        paginationContainer.style.display = 'flex';
    }
});


// Slick mobile
function isMobileView() {
    return window.innerWidth < 1024;
}

function enableMobileSlick() {
    if (!isMobileView() || typeof $ === 'undefined') return;

    $('.pokemon-card__inner').each(function () {
        const $el = $(this);

        if ($el.hasClass('slick-initialized')) return;

        $el.slick({
            arrows: false,
            dots: true,
            infinite: false,
            swipe: true,
            fade: true,
            adaptiveHeight: true
        });

        $el.on('setPosition', function () {
            $el.slick('setPosition');
        });
    });
}

loadPokemons(currentPage);