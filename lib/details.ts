import type { Product } from "./products";
type D = {
  intro: string;
  features: [string, string][];
  material: string;
  operation: string;
  care: string;
  best: string;
};
const types: Record<string, D> = {
  Fabric: {
    intro:
      "A fabric blind brings softness to a window while keeping the lines clean.",
    material: "Woven fabric with a fitted headrail",
    operation: "Chain or motorised",
    care: "Dust with a soft brush or a vacuum on low. Dab marks gently without soaking the fabric.",
    best: "living rooms, bedrooms and studies",
    features: [
      ["Softer light", "Fabric takes the edge off direct sun."],
      ["Privacy when you want it", "Lower it fully to screen the room."],
      ["Tidy when raised", "The fabric gathers or rolls away from the view."],
      ["Made to your window", "Cut to the width and drop you give us."],
    ],
  },
  Slatted: {
    intro: "Slats let you steer daylight precisely, from wide open to closed.",
    material: "Individual slats or vanes on a headrail",
    operation: "Cord, wand or motorised",
    care: "Wipe slats with a soft, dry cloth. Close them one way, wipe, then repeat the other way.",
    best: "kitchens, offices and living spaces",
    features: [
      ["Precise light control", "Tilt to direct light where you want it."],
      [
        "View and privacy",
        "Angle the slats to see out while limiting the view in.",
      ],
      ["Easy to wipe", "Smooth surfaces are simple to keep clean."],
      ["Made to your window", "Sized for an inside or outside fit."],
    ],
  },
  Natural: {
    intro:
      "Natural weave adds texture and warmth, so no two blinds look quite alike.",
    material: "Woven natural fibre",
    operation: "Cord or chain",
    care: "Dust regularly and keep away from standing water and steam.",
    best: "living rooms, dining areas and reading corners",
    features: [
      ["Natural texture", "Grain and tone vary across the weave."],
      ["Warm, dappled light", "The weave filters sun gently."],
      ["Pairs well", "Sits comfortably with timber, linen and stone."],
      ["Made to your window", "Sized to your measurements."],
    ],
  },
  Motorised: {
    intro:
      "Motorised blinds open and close at a touch, which helps with tall or hard-to-reach windows.",
    material: "Fabric blind with a built-in motor",
    operation: "Remote or wall switch",
    care: "Dust the fabric lightly and keep moisture away from the motor.",
    best: "tall windows, bedrooms and media rooms",
    features: [
      ["No cords to pull", "A cleaner look around the window."],
      ["Easy to reach", "Operate high windows from where you are."],
      ["Smooth movement", "The motor raises the blind evenly."],
      ["Planned with you", "We check power options before ordering."],
    ],
  },
  Outdoor: {
    intro:
      "Exterior shading stops much of the sun before it reaches the glass.",
    material: "Weather-facing slats or solar screen",
    operation: "Crank or motorised",
    care: "Brush off dust and grit, and raise the blind in strong wind.",
    best: "patios, balconies and large glazing",
    features: [
      ["Heat control", "Shading outside helps rooms stay cooler."],
      ["Less glare", "Softens harsh afternoon sun."],
      ["Extends your space", "Makes a patio or balcony more usable."],
      ["Fitted to the site", "We assess the fixing surface first."],
    ],
  },
};
export const details = (p: Product) => types[p.type];
