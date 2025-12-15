// Slick banner principal
$(document).ready(function () {
    $('.banners-main').slick({
        arrows: true,
        dots: true,
        autoplay: true,
        autoplaySpeed: 6000,
        infinite: true,
        slidesToShow: 1,
        slidesToScroll: 1,
        adaptiveHeight: true
    });
});

// Prateleira
const firstGenStarters = [1, 4, 7];
const homePokemonShelf = document.getElementById('home-pokemon-shelf');

async function loadHomeStarters() {
    if (!homePokemonShelf) return;

    homePokemonShelf.innerHTML = 'Carregando...';

    try {
        const cards = await Promise.all(
            firstGenStarters.map(async (id) => {
                const data = await fetchPokemonDetails(`https://pokeapi.co/api/v2/pokemon/${id}/`);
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
            })
        );

        homePokemonShelf.innerHTML = '';
        cards.forEach(card => homePokemonShelf.appendChild(card));

        setTimeout(initHomeSlick, 0);
    } catch (err) {
        console.error(err);
        homePokemonShelf.innerHTML = 'Erro ao carregar Pokémon';
    }
}


// Slick da prateleira
function initHomeSlick() {
    if (window.innerWidth >= 1024 || typeof $ === 'undefined') return;

    const $container = $('#home-pokemon-shelf');

    if ($container.hasClass('slick-initialized')) return;

    $container.slick({
        arrows: true,
        dots: false,
        infinite: false,
        slidesToShow: 1,
        slidesToScroll: 1,
        swipe: false,
        adaptiveHeight: true
    });

    $container.find('.pokemon-card__inner').each(function () {
        const $inner = $(this);

        if ($inner.hasClass('slick-initialized')) return;

        $inner.slick({
            arrows: false,
            dots: true,
            infinite: false,
            swipe: true,
            fade: true,
            adaptiveHeight: true
        });
    });

    $container.on('click', '.slick-arrow', function () {
        const currentSlide = $container.slick('slickCurrentSlide');
        const $currentCard = $(
            $container.slick('getSlick').$slides.get(currentSlide)
        ).find('.pokemon-card__inner');

        const internalSlick = $currentCard.slick('getSlick');

        if ($(this).hasClass('slick-next')) {
            if (internalSlick.currentSlide < internalSlick.slideCount - 1) {
                $currentCard.slick('slickNext');
            } else {
                $container.slick('slickNext');
            }
        }

        if ($(this).hasClass('slick-prev')) {
            if (internalSlick.currentSlide > 0) {
                $currentCard.slick('slickPrev');
            } else {
                $container.slick('slickPrev');
            }
        }
    });

    $container.on('afterChange', function (e, slick, current) {
        $container.find('.pokemon-card__inner').each(function (index) {
            if (index !== current) {
                $(this).slick('slickGoTo', 0);
            }
        });
    });
}

loadHomeStarters();


// Lógica de busca
const homeSearchInput = document.getElementById('search-input');
const homeResults = document.getElementById('home-search-results');
const homeStatus = document.getElementById('home-search-status');

const homeSections = document.querySelectorAll(
    '.banners-caroussel, .onde-tudo-iniciou, .creator'
);

let homeSearchTimeout;

if (homeResults && homeStatus) {
    homeResults.style.display = 'none';
    homeStatus.style.display = 'none';
}

function hideHomeSections() {
    homeSections.forEach(section => section.style.display = 'none');
}

function showHomeSections() {
    homeSections.forEach(section => section.style.display = '');
}

if (homeSearchInput && homeResults && homeStatus) {
    homeSearchInput.addEventListener('input', (e) => {
        clearTimeout(homeSearchTimeout);

        const query = e.target.value.toLowerCase().trim();

        homeSearchTimeout = setTimeout(async () => {
            homeResults.innerHTML = '';
            homeStatus.textContent = '';

            if (query === '') {
                homeResults.style.display = 'none';
                homeStatus.style.display = 'none';
                showHomeSections();
                return;
            }

            homeStatus.style.display = 'block';
            homeStatus.textContent = 'Buscando...';
            homeResults.style.display = 'grid';

            if (query.match(/^#?\d+$/)) {
                try {
                    const res = await fetch(
                        `https://pokeapi.co/api/v2/pokemon/${query.replace('#', '')}`
                    );

                    if (!res.ok) throw new Error();

                    const data = await res.json();
                    const card = await createPokemonCard({
                        name: data.name,
                        url: `https://pokeapi.co/api/v2/pokemon/${data.id}/`
                    });

                    homeResults.appendChild(card);
                    homeStatus.style.display = 'none';
                    hideHomeSections();
                    setTimeout(enableMobileSlick, 0);
                    return;
                } catch {
                    homeResults.style.display = 'none';
                    homeStatus.textContent = 'Pokémon não encontrado';
                    showHomeSections();
                    return;
                }
            }

            if (Object.keys(typeColors).includes(query)) {
                try {
                    const typeRes = await fetch(
                        `https://pokeapi.co/api/v2/type/${query}`
                    );
                    const typeData = await typeRes.json();

                    for (const p of typeData.pokemon.slice(0, 12)) {
                        const card = await createPokemonCard({
                            name: p.pokemon.name,
                            url: `https://pokeapi.co/api/v2/pokemon/${p.pokemon.name}/`
                        });
                        homeResults.appendChild(card);
                    }

                    homeStatus.style.display = 'none';
                    hideHomeSections();
                    setTimeout(enableMobileSlick, 0);
                    return;
                } catch {
                    homeResults.style.display = 'none';
                    homeStatus.textContent = 'Tipo não encontrado';
                    showHomeSections();
                    return;
                }
            }

            try {
                const res = await fetch(
                    'https://pokeapi.co/api/v2/pokemon?limit=100000&offset=0'
                );
                const data = await res.json();

                const matched = data.results
                    .filter(p => p.name.includes(query))
                    .slice(0, 12);

                if (!matched.length) {
                    homeResults.style.display = 'none';
                    homeStatus.textContent = 'Nenhum Pokémon encontrado';
                    showHomeSections();
                    return;
                }

                for (const p of matched) {
                    const card = await createPokemonCard({
                        name: p.name,
                        url: `https://pokeapi.co/api/v2/pokemon/${p.name}/`
                    });
                    homeResults.appendChild(card);
                }

                homeStatus.style.display = 'none';
                hideHomeSections();
                setTimeout(enableMobileSlick, 0);
            } catch {
                homeResults.style.display = 'none';
                homeStatus.textContent = 'Erro ao buscar Pokémon';
                showHomeSections();
            }
        }, 400);
    });
}
