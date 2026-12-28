import {
    BedDouble, Binoculars, Bird, Building2, Castle, GalleryVerticalEnd, Landmark, MapPin, Mountain, MountainSnow,
    Rocket, ShoppingBasket, Snowflake, Sun, TreePine, Trees, Umbrella, Utensils, Waves,
} from "lucide-react";

/** Значок по типу места или остановки: один набор и для карточек, и для карты. */
export const KIND_ICONS = {
    canyon: Mountain,
    lake: Waves,
    beach: Umbrella,
    mountain: MountainSnow,
    forest: TreePine,
    bird: Bird,
    desert: Sun,
    landmark: Landmark,
    ruins: Castle,
    petroglyph: Landmark,
    space: Rocket,
    city: Building2,
    ski: Snowflake,
    view: Binoculars,
    market: ShoppingBasket,
    park: Trees,
    museum: GalleryVerticalEnd,
    food: Utensils,
    stay: BedDouble,
    custom: MapPin,
};

export default function KindIcon({ kind, size = 20, ...props }) {
    const Icon = KIND_ICONS[kind] ?? MapPin;
    return <Icon size={size} aria-hidden="true" {...props} />;
}
