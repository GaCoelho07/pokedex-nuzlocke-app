import './style.css';

const API = 'https://pokeapi.co/api/v2';

const types = [
  'normal',
  'fire',
  'water',
  'electric',
  'grass',
  'ice',
  'fighting',
  'poison',
  'ground',
  'flying',
  'psychic',
  'bug',
  'rock',
  'ghost',
  'dragon',
  'dark',
  'steel',
];

const typeColors = {
  normal: '#A8A878',
  fire: '#F08030',
  water: '#6890F0',
  electric: '#F8D030',
  grass: '#78C850',
  ice: '#98D8D8',
  fighting: '#C03028',
  poison: '#A040A0',
  ground: '#E0C068',
  flying: '#A890F0',
  psychic: '#F85888',
  bug: '#A8B820',
  rock: '#B8A038',
  ghost: '#705898',
  dragon: '#7038F8',
  dark: '#705848',
  steel: '#B8B8D0',
};

const abilityDescriptionsPt = {
  overgrow: 'Aumenta o poder dos ataques do tipo Grass quando o HP está baixo.',
  blaze: 'Aumenta o poder dos ataques do tipo Fire quando o HP está baixo.',
  torrent: 'Aumenta o poder dos ataques do tipo Water quando o HP está baixo.',
  'shield-dust': 'Impede que efeitos adicionais de ataques atinjam o Pokémon.',
  'shed-skin':
    'Pode curar automaticamente uma condição negativa ao final do turno.',
  'compound-eyes': 'Aumenta a precisão dos ataques do Pokémon.',
  swarm: 'Aumenta o poder dos ataques do tipo Bug quando o HP está baixo.',
  'keen-eye':
    'Impede que a precisão do Pokémon seja reduzida por efeitos adversários.',
  'run-away':
    'Permite fugir de encontros com Pokémon selvagens, exceto em situações especiais.',
  intimidate: 'Reduz o Attack do Pokémon adversário ao entrar em batalha.',
  static: 'Pode paralisar um adversário que faça contato físico.',
  'sand-veil': 'Aumenta a evasão durante uma tempestade de areia.',
  'poison-point': 'Pode envenenar um adversário que faça contato físico.',
  'cute-charm': 'Pode causar atração em um adversário que faça contato físico.',
  'flash-fire':
    'Anula ataques Fire recebidos e fortalece os próprios ataques Fire.',
  'inner-focus': 'Impede que o Pokémon recue por causa de ataques adversários.',
  chlorophyll: 'Dobra a Speed durante o efeito de Sunny Day.',
  'effect-spore':
    'Pode causar sono, paralisia ou envenenamento em adversários que façam contato físico.',
  'arena-trap': 'Impede que adversários terrestres fujam ou sejam trocados.',
  pickup: 'Pode encontrar itens após batalhas.',
  damp: 'Impede que movimentos explosivos sejam utilizados.',
  'cloud-nine': 'Anula os efeitos climáticos durante a batalha.',
  'vital-spirit': 'Impede que o Pokémon adormeça.',
  synchronize:
    'Pode transmitir envenenamento, paralisia ou queimadura ao adversário que causar essas condições.',
  guts: 'Aumenta o Attack quando o Pokémon está sofrendo uma condição negativa.',
  'water-absorb':
    'Recupera HP quando atingido por um ataque Water, em vez de receber dano.',
  'own-tempo': 'Impede que o Pokémon fique confuso.',
  oblivious: 'Impede que o Pokémon fique apaixonado.',
  'clear-body':
    'Impede que os atributos do Pokémon sejam reduzidos por efeitos adversários.',
  'liquid-ooze':
    'Faz com que adversários que drenam HP recebam dano em vez de recuperar HP.',
  'rock-head': 'Impede o dano de recuo causado pelos próprios ataques.',
  sturdy: 'Impede que movimentos de nocaute instantâneo funcionem.',
  soundproof: 'Protege contra ataques baseados em som.',
  levitate: 'Concede imunidade a ataques Ground.',
  'natural-cure': 'Cura condições negativas quando o Pokémon sai da batalha.',
  'swift-swim': 'Dobra a Speed durante Rain.',
  'magnet-pull':
    'Impede que Pokémon Steel adversários fujam ou sejam trocados.',
  'hyper-cutter':
    'Impede que o Attack do Pokémon seja reduzido por efeitos adversários.',
  'shell-armor': 'Impede que ataques recebidos causem acertos críticos.',
  'early-bird': 'Faz o Pokémon acordar mais rapidamente do sono.',
  'thick-fat': 'Reduz pela metade o dano recebido de ataques Fire e Ice.',
  'huge-power': 'Dobra o Attack do Pokémon.',
  'lightning-rod':
    'Em batalhas em dupla, redireciona para este Pokémon os golpes Electric de alvo único usados pelos adversários. Na terceira geração, não protege contra o dano desses golpes.',
  pressure:
    'Faz o adversário gastar mais PP ao utilizar movimentos contra o Pokémon.',
  immunity: 'Impede que o Pokémon seja envenenado.',
  'serene-grace':
    'Dobra a chance de efeitos adicionais dos ataques acontecerem.',
  'flame-body': 'Pode queimar um adversário que faça contato físico.',
  illuminate: 'Aumenta a chance de encontrar Pokémon selvagens.',
  'color-change':
    'Muda o tipo do Pokémon para o tipo do último ataque que o atingiu.',
  stench:
    'Quando está na primeira posição da equipe, reduz a chance de encontrar Pokémon selvagens. Não possui efeito durante as batalhas.',
  'air-lock': 'Anula os efeitos climáticos durante a batalha.',
};

let pokemonList = [];
let typeChart = {};
let selectedTypes = [];
let searchText = '';
let selectedPokemon = null;
let currentTheme = localStorage.getItem('pokedex-theme') || 'classic';

const CACHE_KEYS = {
  pokemon: 'pokedex-pokemon-v1',
  typeChart: 'pokedex-type-chart-v1',
};

function getSavedData(key) {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : null;
  } catch (error) {
    console.error('Erro ao ler dados salvos:', error);
    return null;
  }
}

function saveData(key, data) {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (error) {
    console.error('Erro ao salvar dados no navegador:', error);
  }
}

document.documentElement.dataset.theme = currentTheme;

const app = document.querySelector('#app');

function typeBadge(type) {
  return `
    <span class="type-badge"
      style="background:${typeColors[type] || '#777'}">
      ${type.toUpperCase()}
    </span>
  `;
}

async function fetchWithLimit(items, limit, callback) {
  const results = [];
  let index = 0;

  async function worker() {
    while (index < items.length) {
      const current = index++;
      results[current] = await callback(items[current]);
    }
  }

  await Promise.all(Array.from({ length: limit }, () => worker()));

  return results;
}

async function loadTypeChart() {
  try {
    const results = await Promise.all(
      types.map(async (type) => {
        const response = await fetch(`${API}/type/${type}`);

        if (!response.ok) {
          throw new Error(`Erro ao carregar o tipo ${type}`);
        }

        return response.json();
      })
    );

    results.forEach((data) => {
      const attackType = data.name;

      typeChart[attackType] = {};

      types.forEach((defenseType) => {
        let multiplier = 1;

        if (
          data.damage_relations.double_damage_to.some(
            (item) => item.name === defenseType
          )
        ) {
          multiplier = 2;
        }

        if (
          data.damage_relations.half_damage_to.some(
            (item) => item.name === defenseType
          )
        ) {
          multiplier = 0.5;
        }

        if (
          data.damage_relations.no_damage_to.some(
            (item) => item.name === defenseType
          )
        ) {
          multiplier = 0;
        }

        typeChart[attackType][defenseType] = multiplier;
      });
    });

    // Generation III: Steel still resists Ghost and Dark.
    typeChart.ghost.steel = 0.5;
    typeChart.dark.steel = 0.5;

    saveData(CACHE_KEYS.typeChart, typeChart);
  } catch (error) {
    console.error('Não foi possível buscar a tabela de tipos:', error);

    const savedChart = getSavedData(CACHE_KEYS.typeChart);

    if (savedChart) {
      Object.assign(typeChart, savedChart);
      console.log('Tabela de tipos carregada do armazenamento local.');
      return;
    }

    throw error;
  }
}

async function loadPokemon() {
  try {
    const response = await fetch(`${API}/pokemon?limit=151`);

    if (!response.ok) {
      throw new Error('Erro ao carregar a lista de Pokémon.');
    }

    const data = await response.json();

    const pokemon = await fetchWithLimit(data.results, 12, async (item) => {
      const response = await fetch(item.url);

      if (!response.ok) {
        throw new Error(`Erro ao carregar ${item.name}`);
      }

      const p = await response.json();

      return {
        id: p.id,
        name: p.name,
        types: p.types.map((t) => t.type.name),
        abilityNames: p.abilities
          .filter((a) => !a.is_hidden)
          .map((a) => a.ability.name),
        image:
          p.sprites.other?.['official-artwork']?.front_default ||
          p.sprites.front_default,
      };
    });

    // Busca os detalhes de cada habilidade apenas uma vez.
    const uniqueAbilities = [
      ...new Set(pokemon.flatMap((p) => p.abilityNames)),
    ];

    const abilityDetails = await fetchWithLimit(
      uniqueAbilities,
      10,
      async (name) => {
        const response = await fetch(`${API}/ability/${name}`);

        if (!response.ok) {
          throw new Error(`Erro ao carregar a habilidade ${name}`);
        }

        const ability = await response.json();

        const portugueseDescription = ability.effect_entries.find(
          (entry) => entry.language.name === 'pt'
        );

        return {
          name: ability.name,
          generation: ability.generation.name,
          description:
            portugueseDescription?.short_effect ||
            abilityDescriptionsPt[ability.name] ||
            'Descrição em português ainda não cadastrada.',
        };
      }
    );

    // Mantém somente habilidades existentes na Generation III.
    const generationThreeAbilities = new Set(
      abilityDetails
        .filter((a) => a.generation === 'generation-iii')
        .map((a) => a.name)
    );

    pokemonList = pokemon.map((p) => ({
      ...p,
      abilities: p.abilityNames
        .filter((name) => generationThreeAbilities.has(name))
        .map((name) => ({
          name,
          description:
            abilityDetails.find((a) => a.name === name)?.description ||
            abilityDescriptionsPt[name] ||
            'Descrição em português ainda não cadastrada.',
        })),
    }));

    saveData(CACHE_KEYS.pokemon, pokemonList);
  } catch (error) {
    console.error('Não foi possível buscar os Pokémon:', error);

    const savedPokemon = getSavedData(CACHE_KEYS.pokemon);

    if (savedPokemon) {
      pokemonList = savedPokemon;
      console.log('Pokémon carregados do armazenamento local.');
      return;
    }

    throw error;
  }
}

function getMultiplier(attackType, defenseTypes) {
  return defenseTypes.reduce((result, defenseType) => {
    return result * (typeChart[attackType]?.[defenseType] ?? 1);
  }, 1);
}

function multiplierLabel(value) {
  if (value === 0) return '0x';
  if (value === 0.25) return '¼x';
  if (value === 0.5) return '½x';
  if (value === 1) return '1x';
  if (value === 2) return '2x';
  if (value === 4) return '4x';
  return `${value}x`;
}

function multiplierClass(value) {
  if (value === 4) return 'danger';
  if (value === 2) return 'warning';
  if (value === 0) return 'immune';
  if (value < 1) return 'resistant';
  return 'neutral';
}

function renderEffectiveness(defenseTypes) {
  const results = types.map((type) => ({
    type,
    multiplier: getMultiplier(type, defenseTypes),
  }));

  const groups = [
    {
      title: 'FRAQUEZAS EXTREMAS',
      subtitle: 'Dano 4 vezes maior',
      className: 'extreme',
      values: results.filter((x) => x.multiplier === 4),
    },
    {
      title: 'FRAQUEZAS',
      subtitle: 'Dano 2 vezes maior',
      className: 'weakness',
      values: results.filter((x) => x.multiplier === 2),
    },
    {
      title: 'RESISTÊNCIAS',
      subtitle: 'Dano reduzido',
      className: 'resistance',
      values: results.filter((x) => x.multiplier > 0 && x.multiplier < 1),
    },
    {
      title: 'IMUNIDADES',
      subtitle: 'Dano completamente anulado',
      className: 'immunity',
      values: results.filter((x) => x.multiplier === 0),
    },
  ];

  return groups
    .filter((group) => group.values.length > 0)
    .map(
      (group) => `
    <div class="effect-group ${group.className}">
      <h3>${group.title}</h3>
      <p class="effect-subtitle">${group.subtitle}</p>

      <div class="effect-list">
        ${
          group.values.length
            ? group.values
                .map(
                  (item) => `
            <div class="effect-item">
              ${typeBadge(item.type)}
              <strong class="${multiplierClass(item.multiplier)}">
                ${multiplierLabel(item.multiplier)}
              </strong>
            </div>
          `
                )
                .join('')
            : '<span class="empty">Nenhum</span>'
        }
      </div>
    </div>
  `
    )
    .join('');
}

function renderTypeFilters() {
  return types
    .map(
      (type) => `
    <button
      class="type-filter ${selectedTypes.includes(type) ? 'active' : ''}"
      style="--type-color:${typeColors[type]}"
      data-type="${type}">
      ${type.toUpperCase()}
    </button>
  `
    )
    .join('');
}

function getFilteredPokemon() {
  return pokemonList.filter((pokemon) => {
    const normalizedSearch = searchText.trim().toLowerCase().replace(/^#/, '');

    const matchesName = pokemon.name.includes(normalizedSearch);

    const matchesNumber =
      /^\d+$/.test(normalizedSearch) && pokemon.id === Number(normalizedSearch);

    const matchesSearch = matchesName || matchesNumber;

    const matchesTypes =
      selectedTypes.length === 0 ||
      selectedTypes.every((type) => pokemon.types.includes(type));

    return matchesSearch && matchesTypes;
  });
}

function renderPokemonCards() {
  const filtered = getFilteredPokemon();

  if (!filtered.length) {
    return '<p class="empty">Nenhum Pokémon encontrado.</p>';
  }

  return filtered
    .map(
      (pokemon) => `
    <button class="pokemon-card" data-pokemon="${pokemon.id}">
      <span class="pokemon-number">
        #${String(pokemon.id).padStart(3, '0')}
      </span>
      <img src="${pokemon.image || ''}" alt="${pokemon.name}"
        loading="lazy">
      <strong>${pokemon.name.toUpperCase()}</strong>
      <div class="card-types">
        ${pokemon.types.map(typeBadge).join('')}
      </div>
    </button>
  `
    )
    .join('');
}

function renderDetails(pokemon) {
  if (!pokemon) return '';

  return `
    <div class="modal-backdrop" id="modal-backdrop">
      <section class="pokemon-details">
        <button class="close-button" id="close-modal">✕</button>

        <span class="pokemon-number">
          #${String(pokemon.id).padStart(3, '0')}
        </span>

        <h2>${pokemon.name.toUpperCase()}</h2>

        <img class="detail-image"
          src="${pokemon.image || ''}" alt="${pokemon.name}">

        <div class="detail-types">
          ${pokemon.types.map(typeBadge).join('')}
        </div>

        <h3>EFETIVIDADE DOS ATAQUES</h3>

        ${renderEffectiveness(pokemon.types)}
        <div class="abilities-section">
        <h3>HABILIDADES POSSÍVEIS</h3>

        <div class="abilities-list">
          ${
            pokemon.abilities.length
              ? pokemon.abilities
                  .map(
                    (ability) => `
                <div class="ability-card">
                  <strong>${ability.name
                    .replace(/-/g, ' ')
                    .toUpperCase()}</strong>
                  <p>${ability.description}</p>
                </div>
              `
                  )
                  .join('')
              : '<span class="empty">Nenhuma habilidade cadastrada para esta geração.</span>'
          }
        </div>
        </div>


        <div class="pokemon-navigation">
          <button data-detail-nav="previous"
            ${pokemon.id === 1 ? 'disabled' : ''}>
            ← ANTERIOR
          </button>

          <button data-detail-nav="next"
            ${pokemon.id === 151 ? 'disabled' : ''}>
            PRÓXIMO →
          </button>
        </div>
      </section>
    </div>
  `;
}

function render() {
  const filtered = getFilteredPokemon();

  app.innerHTML = `
    <header class="top-header">
      <div class="logo">
        <span class="logo-icon">◉</span>
        <div>
          <h1>POKÉDEX</h1>
          <small>KANTO REGION · 151 POKÉMON</small>
        </div>
      </div>
      <div class="header-actions">
        <span class="generation">GENERATION III</span>

        <button id="theme-toggle" class="theme-toggle">
          ${currentTheme === 'classic' ? '🌸 Tema rosa' : '🔴 Tema clássico'}
        </button>
      </div>
    </header>

    <main>
      <section class="search-section">
        <h2>ENCONTRE SEU POKÉMON</h2>

        <input
          id="search"
          type="search"
          placeholder="Digite o nome do Pokémon..."
          value="${searchText}"
        >

        <div class="filter-heading">
          <h3>FILTRAR POR TIPO</h3>
          <button id="clear-filters">LIMPAR</button>
        </div>

        <p class="help-text">
          Selecione até dois tipos para filtrar os Pokémon
          e consultar suas fraquezas e resistências.
        </p>

        <div class="type-grid">
          ${renderTypeFilters()}
        </div>
      </section>

      ${
        selectedTypes.length
          ? `
        <section class="type-results">
          <h2>EFETIVIDADE DA COMBINAÇÃO</h2>
          <div class="detail-types">
            ${selectedTypes.map(typeBadge).join('')}
          </div>
          ${renderEffectiveness(selectedTypes)}
        </section>
      `
          : ''
      }

      <section class="pokemon-section">
        <div class="section-heading">
          <h2>POKÉMON DE KANTO</h2>
          <span>${filtered.length} RESULTADOS</span>
        </div>

        <div class="pokemon-grid">
          ${renderPokemonCards()}
        </div>
      </section>
    </main>

    <footer>
      POKÉDEX AUXILIAR · POKÉMON LEAFGREEN
    </footer>

    ${renderDetails(selectedPokemon)}
  `;

  document.querySelector('#search').addEventListener('input', (event) => {
    searchText = event.target.value;
    const position = event.target.selectionStart;
    render();
    const input = document.querySelector('#search');
    input.focus();
    input.setSelectionRange(position, position);
  });

  document.querySelectorAll('[data-type]').forEach((button) => {
    button.addEventListener('click', () => {
      const type = button.dataset.type;

      if (selectedTypes.includes(type)) {
        selectedTypes = selectedTypes.filter((t) => t !== type);
      } else if (selectedTypes.length < 2) {
        selectedTypes.push(type);
      }

      render();
    });
  });

  document.querySelector('#clear-filters').addEventListener('click', () => {
    selectedTypes = [];
    searchText = '';
    render();
  });

  document.querySelector('#theme-toggle').addEventListener('click', () => {
    currentTheme = currentTheme === 'classic' ? 'pink' : 'classic';

    localStorage.setItem('pokedex-theme', currentTheme);
    document.documentElement.dataset.theme = currentTheme;

    render();
  });

  document.querySelectorAll('[data-pokemon]').forEach((button) => {
    button.addEventListener('click', () => {
      selectedPokemon = pokemonList.find(
        (p) => p.id === Number(button.dataset.pokemon)
      );
      render();
    });
  });

  const closeButton = document.querySelector('#close-modal');

  document.querySelectorAll('[data-detail-nav]').forEach((button) => {
    button.addEventListener('click', () => {
      const direction = button.dataset.detailNav === 'next' ? 1 : -1;
      const nextId = selectedPokemon.id + direction;

      selectedPokemon = pokemonList.find((p) => p.id === nextId);

      render();
    });
  });

  const backdrop = document.querySelector('#modal-backdrop');

  if (closeButton) {
    closeButton.addEventListener('click', () => {
      selectedPokemon = null;
      render();
    });

    backdrop.addEventListener('click', (event) => {
      if (event.target === backdrop) {
        selectedPokemon = null;
        render();
      }
    });
  }
}

async function start() {
  app.innerHTML = `
    <div class="loading">
      <h1>POKÉDEX</h1>
      <p>Carregando os Pokémon de Kanto...</p>
      <div class="loading-ball">◉</div>
      <small>Conectando à PokéAPI</small>
    </div>
  `;

  try {
    await Promise.all([loadTypeChart(), loadPokemon()]);

    render();
  } catch (error) {
    console.error(error);

    app.innerHTML = `
      <div class="loading">
        <h2>Não foi possível carregar a Pokédex.</h2>
        <p>Verifique sua conexão com a internet e tente novamente.</p>
        <button onclick="location.reload()">TENTAR NOVAMENTE</button>
      </div>
    `;
  }
}

start();

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`)
      .then(() => console.log('Pokédex preparada para uso offline.'))
      .catch((error) => console.error('Erro ao registrar Service Worker:', error));
  });
}
