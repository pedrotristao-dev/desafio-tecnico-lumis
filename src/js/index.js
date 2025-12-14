const pokemonList = document.getElementById('pokemon-list');
const statusDiv = document.getElementById('status');
const searchInput = document.getElementById('search-input');
const prevBtn = document.getElementById('prev');
const nextBtn = document.getElementById('next');
const pageInfo = document.getElementById('page-info');

let currentPage = 1;
const limit = 18;
let totalPokemons = 0;

// Função para formatar ID com zeros à esquerda
function formatID(id) {
    return '#' + id.toString().padStart(3, '0');
}

// Função para buscar lista de Pokémon paginada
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

// Função para buscar detalhes de um Pokémon
async function fetchPokemonDetails(url) {
    const res = await fetch(url);
    const data = await res.json();
    return data;
}

// Função para buscar evoluções
async function fetchEvolutions(id) {
    try {
        // Primeiro buscamos o species para obter evolution_chain
        const speciesRes = await fetch(`https://pokeapi.co/api/v2/pokemon-species/${id}/`);
        const speciesData = await speciesRes.json();
        const evoRes = await fetch(speciesData.evolution_chain.url);
        const evoData = await evoRes.json();

        // Extrair nomes de evolução
        const evolutions = [];
        let current = evoData.chain;
        do {
            evolutions.push(current.species.name);
            current = current.evolves_to[0];
        } while(current);

        return evolutions.join(' → ');
    } catch (err) {
        console.error('Erro ao buscar evoluções:', err);
        return 'Não disponível';
    }
}

// Função para criar o card de um Pokémon
// Mapa de cores por tipo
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

// Função para criar o card de um Pokémon
async function createPokemonCard(pokemon) {
    const data = await fetchPokemonDetails(pokemon.url);
    const evolutions = await fetchEvolutions(data.id);

    const card = document.createElement('div');
    card.classList.add('pokemon-card');

    // Cria HTML do card
    card.innerHTML = `
        <div class="card-front">
            <div class="pokemon-type-container">
                <p class="pokemon-type"></p>
                <p class="pokemon-id">${formatID(data.id)}</p>
            </div>
            <img class="pokemon-img" src="${data.sprites.other['official-artwork'].front_default}" alt="${data.name}">
            <h3 class="pokemon-name">${data.name}</h3>
        </div>

        <div class="card-back">
            <img class="pokemon-img-back" src="${data.sprites.other.dream_world.front_default || data.sprites.front_default}" alt="${data.name}">
            <ul class="pokemon-stats">
                ${data.stats.map(stat => `<li><span>${stat.stat.name.toUpperCase()}:</span> ${stat.base_stat}</li>`).join('')}
            </ul>
            <p> WEIGHT: <span>${data.weight / 10} kg</span></p>
            <p> HEIGHT: <span>${data.height / 10} m</span></p>
            <p class="evolutions">EVOLUTIONS: <span>${evolutions}</span></p>
        </div>
    `;

    // Aplica cores individuais para cada tipo
    const typeElement = card.querySelector('.pokemon-type');
    typeElement.innerHTML = data.types.map((t, i) => {
        const color = typeColors[t.type.name] || '#000';
        // adiciona barra "/" entre tipos, exceto no último
        return `<span style="color:${color}">${t.type.name.toUpperCase()}</span>${i < data.types.length - 1 ? ' / ' : ''}`;
    }).join('');

    return card;
}


// Função para renderizar lista de Pokémon
async function renderPokemons(pokemons) {
    pokemonList.innerHTML = '';
    if(pokemons.length === 0) {
        statusDiv.textContent = 'Nenhum Pokémon encontrado';
        return;
    }
    statusDiv.textContent = '';

    for(const pokemon of pokemons) {
        const card = await createPokemonCard(pokemon);
        pokemonList.appendChild(card);
    }
}

// Função principal para carregar página
async function loadPokemons(page = 1) {
    const offset = (page - 1) * limit;
    const pokemons = await fetchPokemons(limit, offset);
    renderPokemons(pokemons);

    // Atualiza info da página
    pageInfo.textContent = `${currentPage}`;
    prevBtn.disabled = currentPage === 1;
    nextBtn.disabled = currentPage * limit >= totalPokemons;
}

// Eventos de paginação
prevBtn.addEventListener('click', () => {
    if(currentPage > 1) {
        currentPage--;
        loadPokemons(currentPage);
    }
});
nextBtn.addEventListener('click', () => {
    currentPage++;
    loadPokemons(currentPage);
});

// Busca instantânea
let searchTimeout;
searchInput.addEventListener('input', (e) => {
    clearTimeout(searchTimeout);
    const query = e.target.value.toLowerCase().trim();
    searchTimeout = setTimeout(async () => {
        if(query === '') {
            loadPokemons(currentPage);
            return;
        }
        try {
            statusDiv.textContent = 'Buscando...';
            const res = await fetch(`https://pokeapi.co/api/v2/pokemon/${query}`);
            if(!res.ok) throw new Error('Pokémon não encontrado');
            const data = await res.json();
            const card = await createPokemonCard({name: data.name, url: `https://pokeapi.co/api/v2/pokemon/${data.id}/`});
            pokemonList.innerHTML = '';
            pokemonList.appendChild(card);
            statusDiv.textContent = '';
        } catch(err) {
            pokemonList.innerHTML = '';
            statusDiv.textContent = 'Pokémon não encontrado';
        }
    }, 500); // delay de 500ms para não buscar a cada tecla
});

// Carrega a primeira página ao iniciar
loadPokemons(currentPage);
