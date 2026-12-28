import { api } from "./client";

export const itineraryApi = {
    generate: (preferences, opts) =>
        api.post("/ai/route", { preferences }, opts),

    save: (itinerary) =>
        api.post("/itinerary", itinerary),

    getById: (id) =>
        api.get(`/itinerary/${id}`),
};
