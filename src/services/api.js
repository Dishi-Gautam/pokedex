import axios from 'axios';

const api = axios.create({
    baseURL: 'https://pokeapi.co/api/v2',
});

export const getPokemonList = async (limit = 20, offset = 0) => {
    try {
        const response = await api.get(`/pokemon?limit=${limit}&offset=${offset}`);
        const results = response.data.results;

        // Fetch details for each valid result
        const detailedPromises = results.map(async (pokemon) => {
            const detailResponse = await axios.get(pokemon.url);
            return detailResponse.data;
        });

        const detailedPokemon = await Promise.all(detailedPromises);
        return {
            results: detailedPokemon,
            count: response.data.count,
            next: response.data.next,
            previous: response.data.previous
        };
    } catch (error) {
        console.error("Error fetching pokemon list:", error);
        throw error;
    }
};

export const getPokemonDetail = async (nameOrId) => {
    try {
        const response = await api.get(`/pokemon/${nameOrId}`);
        return response.data;
    } catch (error) {
        console.error(`Error fetching pokemon ${nameOrId}:`, error);
        throw error;
    }
};

export const getPokemonSpecies = async (nameOrId) => {
    try {
        const response = await api.get(`/pokemon-species/${nameOrId}`);
        return response.data;
    } catch (error) {
        console.error(`Error fetching species ${nameOrId}:`, error);
        throw error;
    }
};

export const getEvolutionChain = async (url) => {
    try {
        const response = await axios.get(url);
        return response.data;
    } catch (error) {
        console.error("Error fetching evolution chain:", error);
        throw error;
    }
};
