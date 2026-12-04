
import { locationGroups } from './locations.js';

const STORAGE_KEY = 'pokedex-captures-v1';

const encounterResults = [
  'captured',
  'missed',
];

function getAllLocations() {
  return locationGroups.flatMap((group) => group.locations);
}

function getSavedRecords() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (!saved) return [];

    const records = JSON.parse(saved);

    return Array.isArray(records) ? records : [];
  } catch (error) {
    console.error('Erro ao carregar registros de capturas:', error);
    return [];
  }
}

function saveRecords(records) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
    return true;
  } catch (error) {
    console.error('Erro ao salvar registros de capturas:', error);
    return false;
  }
}

export function getCaptureRecords() {
  return getSavedRecords();
}

export function getCaptureRecord(locationId) {
  return getSavedRecords().find(
    (record) => record.locationId === locationId
  ) || null;
}

export function saveCaptureRecord(locationId, details = {}) {
  const location = getAllLocations().find(
    (item) => item.id === locationId
  );

  if (!location || !location.encounterAvailable) {
    throw new Error('Localidade inválida ou sem encontros disponíveis.');
  }

  const currentRecords = getSavedRecords();

  
const result = details.result || 'captured';
const pokemonName = String(details.pokemonName || '').trim();

if (!encounterResults.includes(result)) {
  throw new Error('Resultado de encontro inválido.');
}

if (result === 'missed' && pokemonName) {
  throw new Error('Um encontro perdido não deve ter Pokémon registrado.');
}

const record = {
  locationId,
  pokemonName,
  result,
  updatedAt: new Date().toISOString(),
};


  const existingIndex = currentRecords.findIndex(
    (item) => item.locationId === locationId
  );

  if (existingIndex >= 0) {
    currentRecords[existingIndex] = record;
  } else {
    currentRecords.push(record);
  }

  if (!saveRecords(currentRecords)) {
    throw new Error('Não foi possível salvar o registro.');
  }

  return record;
}

export function removeCaptureRecord(locationId) {
  const records = getSavedRecords().filter(
    (record) => record.locationId !== locationId
  );

  return saveRecords(records);
}

export function getCaptureProgress() {
  const locations = getAllLocations().filter(
    (location) => location.encounterAvailable
  );

  const records = getSavedRecords();

  const validRecords = records.filter((record) =>
    locations.some((location) => location.id === record.locationId)
  );

  const captured = validRecords.filter(
    (record) => record.result === 'captured'
  ).length;

  const missed = validRecords.filter(
    (record) => record.result === 'missed'
  ).length;

  const used = captured + missed;

  return {
    total: locations.length,
    used,
    captured,
    missed,
    remaining: locations.length - used,
    percentage: locations.length
      ? Math.round((used / locations.length) * 100)
      : 0,
  };
}
