import './style.css';
import {
  getCaptureRecords,
  getCaptureRecord,
  saveCaptureRecord,
  removeCaptureRecord,
  getCaptureProgress,
} from './captures.js';

import { locationGroups } from './locations.js';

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
let favorites = JSON.parse(localStorage.getItem('pokedex-favorites') || '[]');
let selectedTypes = [];
let searchText = '';
let selectedPokemon = null;
let currentTheme = localStorage.getItem('pokedex-theme') || 'classic';
let currentView = 'pokedex';
let selectedCaptureLocation = null;
let captureSearchText = '';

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

function saveFavorites() {
  localStorage.setItem('pokedex-favorites', JSON.stringify(favorites));
}

function toggleFavorite(pokemonId) {
  if (favorites.includes(pokemonId)) {
    favorites = favorites.filter((id) => id !== pokemonId);
  } else {
    favorites.push(pokemonId);
  }

  saveFavorites();
}


function renderPokemonCards() {
  const showFavorites = !searchText.trim() && selectedTypes.length === 0;

  const filtered = getFilteredPokemon().filter((pokemon) =>
    !showFavorites || !favorites.includes(pokemon.id)
  );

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

      <span class="favorite-star ${favorites.includes(pokemon.id) ? 'active' : ''}"
        data-favorite="${pokemon.id}"
        title="${favorites.includes(pokemon.id) ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}">
        ${favorites.includes(pokemon.id) ? '★' : '☆'}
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


function renderFavoriteCards() {
  const favoritePokemon = pokemonList.filter((pokemon) =>
    favorites.includes(pokemon.id)
  );

  if (!favoritePokemon.length) {
    return '';
  }

  return `
    <section class="pokemon-section favorites-section">
      <div class="section-heading">
        <h2>★ POKÉMON FAVORITOS</h2>
        <span>${favoritePokemon.length} FAVORITOS</span>
      </div>

      <div class="pokemon-grid">
        ${favoritePokemon
          .map(
            (pokemon) => `
          <button class="pokemon-card" data-pokemon="${pokemon.id}">
            <span class="pokemon-number">
              #${String(pokemon.id).padStart(3, '0')}
            </span>

            <span class="favorite-star active"
              data-favorite="${pokemon.id}"
              title="Remover dos favoritos">
              ★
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
          .join('')}
      </div>
    </section>
  `;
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


function renderCaptureForm() {
  if (!selectedCaptureLocation) return '';

  const location = locationGroups
    .flatMap((group) => group.locations)
    .find((item) => item.id === selectedCaptureLocation);

  if (!location) return '';

  const record = getCaptureRecord(location.id);

  const selectedValue =
    record?.result === 'missed'
      ? 'Perdeu encontro'
      : record?.pokemonName || '';

  return `
    <div class="capture-form-backdrop">
      <form id="capture-form" class="capture-form">
        <h2>${record ? 'EDITAR REGISTRO' : 'REGISTRAR ENCONTRO'}</h2>

        <p class="capture-location-name">${location.name}</p>

        <label for="capture-pokemon">Resultado do encontro</label>

        <input
          id="capture-pokemon"
          name="pokemonName"
          type="text"
          list="pokemon-options"
          placeholder="Pesquise ou escolha um Pokémon..."
          value="${selectedValue}"
          autocomplete="off"
          required
        >

        <datalist id="pokemon-options">
          <option value="Perdeu encontro"></option>
          ${pokemonList.map((pokemon) => `
            <option value="${pokemon.name.charAt(0).toUpperCase() + pokemon.name.slice(1)}"></option>
          `).join('')}
        </datalist>

        <div class="capture-form-actions">
          <button type="button" id="cancel-capture">
            CANCELAR
          </button>

          ${
            record
              ? `<button type="button" id="delete-capture">EXCLUIR</button>`
              : ''
          }

          <button type="submit">
            SALVAR
          </button>
        </div>
      </form>
    </div>
  `;
}

function renderCaptureScreen() {
  const records = getCaptureRecords();
  const progress = getCaptureProgress();
  const search = captureSearchText.trim().toLowerCase();

  const filteredRecords = records.filter((record) => {
    const location = locationGroups
      .flatMap((group) => group.locations)
      .find((item) => item.id === record.locationId);

    return location && (
      location.name.toLowerCase().includes(search) ||
      (record.pokemonName || '').toLowerCase().includes(search)
    );
  });

  const sortedRecords = [...filteredRecords].sort((a, b) => {
    const locationA = locationGroups
      .flatMap((group) => group.locations)
      .find((item) => item.id === a.locationId);
  
    const locationB = locationGroups
      .flatMap((group) => group.locations)
      .find((item) => item.id === b.locationId);
  
      return (locationA?.name || '').localeCompare(
        locationB?.name || '',
        'en',
        { numeric: true }
      );
  });

  const hasAvailableResults = locationGroups.some((group) =>
  group.locations.some((location) =>
    location.encounterAvailable &&
    !records.some((record) => record.locationId === location.id) &&
    location.name.toLowerCase().includes(search)
  )
);

const hasSearchResults =
  filteredRecords.length > 0 || hasAvailableResults;

  return `
    <section class="capture-page">
    <div class="capture-search-section">
      <input
        id="capture-search"
        type="search"
        placeholder="Pesquisar rota, cidade, caverna..."
        value="${captureSearchText}"
        autocomplete="off"
      >
    </div>

      <div class="capture-summary">
        <h2>PROGRESSO DO NUZLOCKE</h2>

        <div class="capture-progress-numbers">
          <strong>${progress.used}</strong>
          <span>de ${progress.total} áreas utilizadas</span>
        </div>

        <div class="capture-progress-bar">
          <div style="width: ${progress.percentage}%"></div>
        </div>

        <div class="capture-stats">
          <span>★ ${progress.captured} capturadas</span>
          <span>✕ ${progress.missed} perdidas</span>
          <span>${progress.remaining} disponíveis</span>
        </div>
      </div>

      <section class="capture-section">
        <div class="section-heading">
          <h2>★ ÁREAS UTILIZADAS</h2>
          <span>${progress.used} REGISTROS</span>
        </div>

        <div class="capture-list">
          ${
            sortedRecords.length
              ? sortedRecords.map((record) => {
                  const location = locationGroups
                    .flatMap((group) => group.locations)
                    .find((item) => item.id === record.locationId);

                  if (!location) return '';                 
                return `
                <article class="capture-card used">
                  <div class="capture-card-info">
                    <strong>${location.name}</strong>

                    ${
                      record.result === 'captured'
                        ? `
                          <span class="capture-card-result">
                            ★ ${record.pokemonName || 'Pokémon não informado'}
                          </span>
                        `
                        : `
                          <span class="capture-card-result missed">
                            ✕ Encontro perdido
                          </span>
                        `
                    }
                  </div>

                  <button class="capture-action-button" data-edit-capture="${location.id}">
                    EDITAR
                  </button>
                </article>
                `;

                }).join('')
                : search
                ? hasSearchResults
                  ? '<p class="empty">Nenhuma área utilizada corresponde à pesquisa.</p>'
                  : ''
                : '<p class="empty">Nenhuma área utilizada ainda.</p>'
          }
        </div>
      </section>

      ${locationGroups.map((group) => {
        const availableLocations = group.locations.filter(
          (location) =>
            location.encounterAvailable &&
            !records.some((record) => record.locationId === location.id) &&
            location.name.toLowerCase().includes(search)
        );

        if (!availableLocations.length) return '';

        return `
          <section class="capture-section">
            <div class="section-heading">
              <h2>${group.name.toUpperCase()}</h2>
              <span>${availableLocations.length} DISPONÍVEIS</span>
            </div>

            <div class="capture-list">
              ${availableLocations.map((location) => `
                <article class="capture-card">
                  <strong>${location.name}</strong>

                  <button class="capture-action-button" data-edit-capture="${location.id}">
                    REGISTRAR
                  </button>
                </article>
              `).join('')}
            </div>
          </section>
        `;
      }).join('')}

      ${
        search && !hasSearchResults
          ? '<p class="empty">Nenhuma localidade ou Pokémon encontrado.</p>'
          : ''
      }

    </section>
  `;
}

function renderCaptureView() {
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
        <button id="go-pokedex" class="theme-toggle">
          POKÉDEX
        </button>

        <button id="theme-toggle" class="theme-toggle">
          ${currentTheme === 'classic' ? '🌸 Tema rosa' : '🔴 Tema clássico'}
        </button>
      </div>
    </header>

    <main>
      <div class="capture-page-heading">
        <h2>REGISTRO DE CAPTURAS</h2>
        <p>Controle os encontros da sua jornada em Kanto.</p>
      </div>

      ${renderCaptureScreen()}
      ${renderCaptureForm()}
    </main>
  `;

  
document.querySelector('#go-pokedex').addEventListener('click', () => {
  currentView = 'pokedex';
  selectedCaptureLocation = null;
  captureSearchText = '';
  render();
});

const captureSearch = document.querySelector('#capture-search');

captureSearch.addEventListener('input', () => {
  const cursorPosition = captureSearch.selectionStart;

  captureSearchText = captureSearch.value;
  render();

  const updatedSearch = document.querySelector('#capture-search');

  updatedSearch.focus();
  updatedSearch.setSelectionRange(cursorPosition, cursorPosition);
});

  document.querySelector('#theme-toggle').addEventListener('click', () => {
    currentTheme = currentTheme === 'classic' ? 'pink' : 'classic';

    localStorage.setItem('pokedex-theme', currentTheme);
    document.documentElement.dataset.theme = currentTheme;

    render();
  });

  document.querySelectorAll('[data-edit-capture]').forEach((button) => {
    button.addEventListener('click', () => {
      selectedCaptureLocation = button.dataset.editCapture;
      render();
    });
  });

  const captureForm = document.querySelector('#capture-form');

  if (captureForm) {    
    captureForm.addEventListener('submit', (event) => {
      event.preventDefault();

      const formData = new FormData(captureForm);
      const selectedName = String(formData.get('pokemonName')).trim();

      if (selectedName === 'Perdeu encontro') {
        saveCaptureRecord(selectedCaptureLocation, {
          result: 'missed',
        });
      } else {
        const pokemon = pokemonList.find(
          (item) =>
            item.name.toLowerCase() === selectedName.toLowerCase()
        );

        if (!pokemon) {
          alert('Escolha um Pokémon da lista ou marque "Perdeu encontro".');
          return;
        }

        saveCaptureRecord(selectedCaptureLocation, {
          result: 'captured',
          pokemonName:
            pokemon.name.charAt(0).toUpperCase() +
            pokemon.name.slice(1),
        });
      }

      selectedCaptureLocation = null;
      render();
    });

    document.querySelector('#cancel-capture').addEventListener('click', () => {
      selectedCaptureLocation = null;
      render();
    });

    const deleteButton = document.querySelector('#delete-capture');

    if (deleteButton) {
      deleteButton.addEventListener('click', () => {
        removeCaptureRecord(selectedCaptureLocation);
        selectedCaptureLocation = null;
        render();
      });
    }
  }
}

function render() {
  if (currentView === 'captures') {
    renderCaptureView();
    return;
  }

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
        <button id="go-captures" class="theme-toggle">
          CAPTURAS
        </button>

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

      ${
        !searchText.trim() && selectedTypes.length === 0
          ? renderFavoriteCards()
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

  document.querySelector('#go-captures').addEventListener('click', () => {
    currentView = 'captures';
    selectedCaptureLocation = null;
    render();
  });

  document.querySelectorAll('[data-pokemon]').forEach((button) => {
    button.addEventListener('click', (event) => {
      const favoriteButton = event.target.closest('[data-favorite]');

      if (favoriteButton) {
        event.preventDefault();
        event.stopPropagation();

        toggleFavorite(Number(favoriteButton.dataset.favorite));
        render();
        return;
      }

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
