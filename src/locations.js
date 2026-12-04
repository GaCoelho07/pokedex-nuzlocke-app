
const noEncounterLocations = new Set([
    'Ember Spa',
    'Lavender Town',
    'Pewter City',
    'Pokémon League',
    'Rocket Hideout',
    'Rocket Warehouse',
    'Seven Island',
    'Six Island',
    'Three Island',
    'Three Isle Path',
    'Two Island',
  ]);
  
  const eventOnlyLocations = new Set([
    'Birth Island',
    'Navel Rock',
  ]);
  
  function createLocations(names) {
    return names.split('|').map((name) => ({
      id: name
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, ''),
  
      name,
  
      encounterAvailable: !noEncounterLocations.has(name),
  
      eventOnly: eventOnlyLocations.has(name),
    }));
  }
  
  export const locationGroups = [
    {
      id: 'routes',
      name: 'Rotas',
      locations: createLocations(
        'Route 1|Route 2|Route 3|Route 4|Route 5|Route 6|Route 7|Route 8|Route 9|Route 10|Route 11|Route 12|Route 13|Route 14|Route 15|Route 16|Route 17|Route 18|Route 22|Route 23|Route 24|Route 25'
      ),
    },
  
    {
      id: 'water-routes',
      name: 'Rotas marítimas',
      locations: createLocations(
        'Route 19|Route 20|Route 21'
      ),
    },
  
    {
      id: 'cities',
      name: 'Cidades e ilhas habitadas',
      locations: createLocations(
        'Pallet Town|Viridian City|Pewter City|Cerulean City|Vermilion City|Lavender Town|Celadon City|Fuchsia City|Saffron City|Cinnabar Island|One Island|Two Island|Three Island|Four Island|Five Island|Six Island|Seven Island|Pokémon League'
      ),
    },
  
    {
      id: 'caves',
      name: 'Cavernas e construções',
      locations: createLocations(
        "Mt. Moon|Diglett's Cave|Rock Tunnel|Seafoam Islands|Victory Road|Cerulean Cave|Icefall Cave|Lost Cave|Altering Cave|Mt. Ember|Pokémon Mansion|Pokémon Tower|Power Plant|Rocket Hideout|Rocket Warehouse|S.S. Anne|Silph Co.|Underground Path|Trainer Tower|Navel Rock"
      ),
    },
  
    {
      id: 'forests',
      name: 'Florestas e áreas naturais',
      locations: createLocations(
        'Viridian Forest|Berry Forest|Pattern Bush|Safari Zone'
      ),
    },
  
    {
      id: 'sevii',
      name: 'Sevii Islands e áreas externas',
      locations: createLocations(
        'Bond Bridge|Canyon Entrance|Cape Brink|Ember Spa|Five Isle Meadow|Green Path|Kindle Road|Memorial Pillar|Outcast Island|Resort Gorgeous|Ruin Valley|Sevault Canyon|Tanoby Ruins|Three Isle Path|Three Isle Port|Treasure Beach|Water Labyrinth|Water Path'
      ),
    },
  
    {
      id: 'chambers',
      name: 'Tanoby Chambers',
      locations: createLocations(
        'Monean Chamber|Liptoo Chamber|Weepth Chamber|Dilford Chamber|Scufib Chamber|Rixy Chamber|Viapois Chamber'
      ),
    },
  
    {
      id: 'events',
      name: 'Ilhas de eventos especiais',
      locations: createLocations(
        'Birth Island'
      ),
    },
  ];
  