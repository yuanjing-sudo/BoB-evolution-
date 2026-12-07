/**
 * Blob Evolution - Cosmetics & Wardrobe Manager
 * Unlockable skins, animated hats/accessories, and custom particle auras.
 */

export interface BlobSkin {
  id: string;
  name: string;
  description: string;
  color: string;
  secondaryColor: string;
  metalness: number;
  roughness: number;
  unlockedByDefault?: boolean;
  requiredStars: number;
}

export interface BlobHat {
  id: string;
  name: string;
  type: 'crown' | 'wizard' | 'propeller' | 'party' | 'halo' | 'goggles' | 'horns' | 'flower';
  color: string;
  requiredStars: number;
}

export interface BlobAura {
  id: string;
  name: string;
  particleColor: number;
  requiredStars: number;
}

export const SKINS: BlobSkin[] = [
  { id: 'default', name: 'Jelly Cyan', description: 'The original elastic blue slime.', color: '#38bdf8', secondaryColor: '#ec4899', metalness: 0.1, roughness: 0.25, unlockedByDefault: true, requiredStars: 0 },
  { id: 'bubblegum', name: 'Bubblegum Pink', description: 'Chewy sweet and ultra-elastic.', color: '#f472b6', secondaryColor: '#fda4af', metalness: 0.05, roughness: 0.2, requiredStars: 3 },
  { id: 'slime_green', name: 'Emerald Slime', description: 'Radioactive green with high bounce.', color: '#22c55e', secondaryColor: '#a3e635', metalness: 0.1, roughness: 0.15, requiredStars: 8 },
  { id: 'golden_king', name: 'Golden Sovereign', description: 'Gilded with 24k mirror-polished bullion.', color: '#fbbf24', secondaryColor: '#fef08a', metalness: 0.95, roughness: 0.1, requiredStars: 20 },
  { id: 'cosmic_void', name: 'Cosmic Nebula', description: 'Deep space purple embedded with stellar dust.', color: '#7c3aed', secondaryColor: '#c084fc', metalness: 0.4, roughness: 0.2, requiredStars: 35 },
  { id: 'cyber_neon', name: 'Cyberpunk Grid', description: 'Illuminated neon cyan with dark chrome accents.', color: '#06b6d4', secondaryColor: '#f43f5e', metalness: 0.8, roughness: 0.1, requiredStars: 50 },
  { id: 'magma_core', name: 'Molten Core', description: 'Smoldering obsidian with liquid lava veins.', color: '#ea580c', secondaryColor: '#ef4444', metalness: 0.6, roughness: 0.35, requiredStars: 70 },
  { id: 'rainbow_prism', name: 'Rainbow Prismatic', description: 'Shifting spectral sheen reflecting every hue.', color: '#ec4899', secondaryColor: '#38bdf8', metalness: 0.5, roughness: 0.05, requiredStars: 90 },
];

export const HATS: BlobHat[] = [
  { id: 'none', name: 'None', type: 'crown', color: '#000000', requiredStars: 0 },
  { id: 'party_hat', name: 'Party Cone', type: 'party', color: '#f43f5e', requiredStars: 5 },
  { id: 'propeller_beanie', name: 'Propeller Beanie', type: 'propeller', color: '#38bdf8', requiredStars: 15 },
  { id: 'wizard_hat', name: 'Archmage Hat', type: 'wizard', color: '#8b5cf6', requiredStars: 30 },
  { id: 'angel_halo', name: 'Celestial Halo', type: 'halo', color: '#fef08a', requiredStars: 45 },
  { id: 'golden_crown', name: 'Royal Crown', type: 'crown', color: '#facc15', requiredStars: 60 },
  { id: 'vr_goggles', name: 'Cyber Visor', type: 'goggles', color: '#06b6d4', requiredStars: 75 },
  { id: 'viking_horns', name: 'Viking Horns', type: 'horns', color: '#78350f', requiredStars: 85 },
];

export const AURAS: BlobAura[] = [
  { id: 'none', name: 'None', particleColor: 0x000000, requiredStars: 0 },
  { id: 'starlight', name: 'Starlight Sparkles', particleColor: 0xfacc15, requiredStars: 10 },
  { id: 'frost_flakes', name: 'Frost Flakes', particleColor: 0x38bdf8, requiredStars: 25 },
  { id: 'molten_embers', name: 'Molten Embers', particleColor: 0xf97316, requiredStars: 40 },
  { id: 'electric_sparks', name: 'Electric Arcs', particleColor: 0xeab308, requiredStars: 65 },
  { id: 'rainbow_trail', name: 'Prismatic Dust', particleColor: 0xf472b6, requiredStars: 80 },
];

export class CosmeticsManager {
  public equippedSkin: string = 'default';
  public equippedHat: string = 'none';
  public equippedAura: string = 'none';

  constructor() {
    this.loadFromStorage();
  }

  private loadFromStorage() {
    try {
      const data = localStorage.getItem('blob_evolution_cosmetics_v1');
      if (data) {
        const parsed = JSON.parse(data);
        if (parsed.skin) this.equippedSkin = parsed.skin;
        if (parsed.hat) this.equippedHat = parsed.hat;
        if (parsed.aura) this.equippedAura = parsed.aura;
      }
    } catch {
      // Ignore
    }
  }

  public saveToStorage() {
    try {
      localStorage.setItem('blob_evolution_cosmetics_v1', JSON.stringify({
        skin: this.equippedSkin,
        hat: this.equippedHat,
        aura: this.equippedAura,
      }));
    } catch {
      // Ignore
    }
  }

  public equipSkin(id: string) {
    this.equippedSkin = id;
    this.saveToStorage();
  }

  public equipHat(id: string) {
    this.equippedHat = id;
    this.saveToStorage();
  }

  public equipAura(id: string) {
    this.equippedAura = id;
    this.saveToStorage();
  }
}

export const cosmeticsManager = new CosmeticsManager();
