import type { TrashItem } from './types';

export const allTrashItems: TrashItem[] = [
	{ name: 'Hel trämöbel', targetId: 'aterbruk', icon: '🪑', iconId: 'wood-chair', category: 'Återbruk' },
	{ name: 'Fungerande cykel', targetId: 'aterbruk', icon: '🚲', iconId: 'bike', category: 'Återbruk' },
	{ name: 'Fin vas', targetId: 'aterbruk', icon: '🏺', iconId: 'vase', category: 'Återbruk' },
	{ name: 'Fina bestick', targetId: 'aterbruk', icon: '🍴', iconId: 'cutlery', category: 'Återbruk' },
	{ name: 'Hel kastrull', targetId: 'aterbruk', icon: '🥘', iconId: 'pot', category: 'Återbruk' },
	{ name: 'Hel fåtölj', targetId: 'aterbruk', icon: '🪑', iconId: 'armchair', category: 'Återbruk' },

	{ name: 'Hel skida', targetId: 'sport_fritidsutrustning', icon: '🎿', iconId: 'ski', category: 'Sport- och fritidsutrustning' },
	{ name: 'Hel skridsko', targetId: 'sport_fritidsutrustning', icon: '⛸️', iconId: 'skate', category: 'Sport- och fritidsutrustning' },
	{ name: 'Helt tält', targetId: 'sport_fritidsutrustning', icon: '⛺', iconId: 'tent', category: 'Sport- och fritidsutrustning' },
	{ name: 'Hel flytväst', targetId: 'sport_fritidsutrustning', icon: '🦺', iconId: 'life-vest', category: 'Sport- och fritidsutrustning' },
	{ name: 'Hel fotboll', targetId: 'sport_fritidsutrustning', icon: '⚽', iconId: 'soccer-ball', category: 'Sport- och fritidsutrustning' },
	{ name: 'Hel basketboll', targetId: 'sport_fritidsutrustning', icon: '🏀', iconId: 'basketball', category: 'Sport- och fritidsutrustning' },
	{ name: 'Helt tennisracket', targetId: 'sport_fritidsutrustning', icon: '🎾', iconId: 'tennis-racket', category: 'Sport- och fritidsutrustning' },
	{ name: 'Hel hockeyklubba', targetId: 'sport_fritidsutrustning', icon: '🏒', iconId: 'hockey-stick', category: 'Sport- och fritidsutrustning' },
	{ name: 'Hel cykelhjälm', targetId: 'sport_fritidsutrustning', icon: '🚲', iconId: 'bike-helmet', category: 'Sport- och fritidsutrustning' },

	{ name: 'Hel tröja', targetId: 'textilinsamling', icon: '👕', iconId: 'shirt', category: 'Kläder och textil – helt och rent' },
	{ name: 'Hel byxa', targetId: 'textilinsamling', icon: '👖', iconId: 'pants', category: 'Kläder och textil – helt och rent' },
	{ name: 'Hel sko', targetId: 'textilinsamling', icon: '👞', iconId: 'shoe', category: 'Kläder och textil – helt och rent' },
	{ name: 'Fin klänning', targetId: 'textilinsamling', icon: '👗', iconId: 'dress', category: 'Kläder och textil – helt och rent' },
	{ name: 'Hel gardin', targetId: 'textilinsamling', icon: '🪟', iconId: 'curtain', category: 'Kläder och textil – helt och rent' },

	{ name: 'Trasig tröja', targetId: 'energiatervinning', icon: '👕', iconId: 'shirt', broken: true, category: 'Energiåtervinning' },
	{ name: 'Trasig byxa', targetId: 'energiatervinning', icon: '👖', iconId: 'pants', broken: true, category: 'Energiåtervinning' },
	{ name: 'Strumpor', targetId: 'energiatervinning', icon: '🧦', iconId: 'socks', broken: true, category: 'Energiåtervinning' },
	{ name: 'Trasig sko', targetId: 'energiatervinning', icon: '👟', iconId: 'shoe', broken: true, category: 'Energiåtervinning' },
	{ name: 'Trasigt gosedjur', targetId: 'energiatervinning', icon: '🧸', iconId: 'teddy', broken: true, category: 'Energiåtervinning' },
	{ name: 'Trasig plastboll', targetId: 'energiatervinning', icon: '🏐', iconId: 'plastic-ball', broken: true, category: 'Energiåtervinning' },
	{ name: 'Trasigt paraply', targetId: 'energiatervinning', icon: '☂️', iconId: 'umbrella', broken: true, category: 'Energiåtervinning' },
	{ name: 'Trasig ryggsäck', targetId: 'energiatervinning', icon: '🎒', iconId: 'backpack', broken: true, category: 'Energiåtervinning' },
	{ name: 'Madrass', targetId: 'energiatervinning', icon: '🛏️', iconId: 'mattress', category: 'Energiåtervinning' },
	{ name: 'Sliten matta', targetId: 'energiatervinning', icon: '🧶', iconId: 'rug', broken: true, category: 'Energiåtervinning' },
	{ name: 'Markskiva i frigolit', targetId: 'energiatervinning', icon: '⬜', iconId: 'styrofoam', category: 'Energiåtervinning' },
	{ name: 'Trasig fotboll', targetId: 'energiatervinning', icon: '⚽', iconId: 'soccer-ball', broken: true, category: 'Energiåtervinning' },
	{ name: 'Trasig hockeyklubba', targetId: 'energiatervinning', icon: '🏒', iconId: 'hockey-stick', broken: true, category: 'Energiåtervinning' },
	{ name: 'Trasig skida', targetId: 'energiatervinning', icon: '🎿', iconId: 'ski', broken: true, category: 'Energiåtervinning' },
	{ name: 'Trasig cykelhjälm', targetId: 'energiatervinning', icon: '🚲', iconId: 'bike-helmet', broken: true, category: 'Energiåtervinning' },
	{ name: 'Trasig flytväst', targetId: 'energiatervinning', icon: '🦺', iconId: 'life-vest', broken: true, category: 'Energiåtervinning' },

	{ name: 'Trasig cykel', targetId: 'metall', icon: '🚲', iconId: 'bike', broken: true, category: 'Metall' },
	{ name: 'Sliten stekpanna', targetId: 'metall', icon: '🍳', iconId: 'frying-pan', broken: true, category: 'Metall' },
	{ name: 'Trasig kastrull', targetId: 'metall', icon: '🍲', iconId: 'pot', broken: true, category: 'Metall' },
	{ name: 'Sliten hammare', targetId: 'metall', icon: '🔨', iconId: 'hammer', broken: true, category: 'Metall' },
	{ name: 'Skruv', targetId: 'metall', icon: '🔩', iconId: 'screw', category: 'Metall' },
	{ name: 'Sliten yxa', targetId: 'metall', icon: '🪓', iconId: 'axe', broken: true, category: 'Metall' },

	{ name: 'Tjock-TV', targetId: 'farligt_avfall', icon: '📺', iconId: 'crt-tv', category: 'Farligt avfall' },
	{ name: 'Platt-TV', targetId: 'farligt_avfall', icon: '🖥️', iconId: 'flat-tv', category: 'Farligt avfall' },
	{ name: 'Bilbatteri', targetId: 'farligt_avfall', icon: '🔋', iconId: 'car-battery', category: 'Farligt avfall' },
	{ name: 'Målarfärg', targetId: 'farligt_avfall', icon: '🎨', iconId: 'paint-can-full', category: 'Farligt avfall' },
	{ name: 'Nagellack', targetId: 'farligt_avfall', icon: '💅', iconId: 'nail-polish', category: 'Farligt avfall' },
	{ name: 'Spillolja', targetId: 'farligt_avfall', icon: '🛢️', iconId: 'waste-oil', category: 'Farligt avfall' },
	{ name: 'Sprayflaska', targetId: 'farligt_avfall', icon: '🧴', iconId: 'spray-can', category: 'Farligt avfall' },

	{ name: 'Laptop', targetId: 'elektronikavfall', icon: '💻', iconId: 'laptop', category: 'Elektronikavfall' },
	{ name: 'Mobiltelefon', targetId: 'elektronikavfall', icon: '📱', iconId: 'phone', category: 'Elektronikavfall' },
	{ name: 'Skrivare', targetId: 'elektronikavfall', icon: '🖨️', iconId: 'printer', category: 'Elektronikavfall' },
	{ name: 'Mikrovågsugn', targetId: 'elektronikavfall', icon: '📺', iconId: 'microwave', category: 'Elektronikavfall' },
	{ name: 'Sladd', targetId: 'elektronikavfall', icon: '🔌', iconId: 'cord', category: 'Elektronikavfall' },
	{ name: 'Borrmaskin', targetId: 'elektronikavfall', icon: '🛠️', iconId: 'drill', category: 'Elektronikavfall' },
	{ name: 'Glödlampa', targetId: 'elektronikavfall', icon: '💡', iconId: 'bulb', category: 'Elektronikavfall' },
	{ name: 'Lysrör', targetId: 'elektronikavfall', icon: '💡', iconId: 'fluorescent', category: 'Elektronikavfall' },

	{ name: 'Trasig trästol', targetId: 'tra', icon: '🪑', iconId: 'wood-chair', broken: true, category: 'Trä' },
	{ name: 'Trasig byrå', targetId: 'tra', icon: '🗄️', iconId: 'dresser', broken: true, category: 'Trä' },
	{ name: 'Trädörr', targetId: 'tra', icon: '🚪', iconId: 'wood-door', category: 'Trä' },
	{ name: 'Trasig stege', targetId: 'tra', icon: '🪜', iconId: 'ladder', broken: true, category: 'Trä' },

	{ name: 'Kartong', targetId: 'pappersforpackningar', icon: '📦', iconId: 'cardboard-box', category: 'Pappersförpackningar' },
	{ name: 'Papperskasse', targetId: 'pappersforpackningar', icon: '🛍️', iconId: 'paper-bag', category: 'Pappersförpackningar' },
	{ name: 'Mjölkpaket', targetId: 'pappersforpackningar', icon: '📦', iconId: 'milk-carton', category: 'Pappersförpackningar' },
	{ name: 'Pizzakartong', targetId: 'pappersforpackningar', icon: '📦', iconId: 'pizza-box', category: 'Pappersförpackningar' },
	{ name: 'Äggkartong', targetId: 'pappersforpackningar', icon: '📦', iconId: 'egg-carton', category: 'Pappersförpackningar' },
	{ name: 'Pastakartong', targetId: 'pappersforpackningar', icon: '📦', iconId: 'pasta-box', category: 'Pappersförpackningar' },

	{ name: 'Ketchupflaska', targetId: 'plastforpackningar', icon: '🧴', iconId: 'ketchup', category: 'Plastförpackningar' },
	{ name: 'Creme fraiche-burk', targetId: 'plastforpackningar', icon: '🫙', iconId: 'creme-fraiche', category: 'Plastförpackningar' },
	{ name: 'Schampoflaska', targetId: 'plastforpackningar', icon: '🧴', iconId: 'shampoo', category: 'Plastförpackningar' },
	{ name: 'Godispapper', targetId: 'plastforpackningar', icon: '🍬', iconId: 'candy-wrapper', category: 'Plastförpackningar' },
	{ name: 'Bensindunk i plast', targetId: 'plastforpackningar', icon: '⛽', iconId: 'plastic-jerrycan', category: 'Plastförpackningar' },
	{ name: 'Innerkruka i plast', targetId: 'plastforpackningar', icon: '🪴', iconId: 'plastic-pot', category: 'Plastförpackningar' },

	{ name: 'Konservburk', targetId: 'metallforpackningar', icon: '🥫', iconId: 'tin-can', category: 'Metallförpackningar' },
	{ name: 'Aluminiumfolie', targetId: 'metallforpackningar', icon: '🪙', iconId: 'foil', category: 'Metallförpackningar' },
	{ name: 'Kapsyl', targetId: 'metallforpackningar', icon: '🪙', iconId: 'bottle-cap', category: 'Metallförpackningar' },
	{ name: 'Tom färgburk i metall', targetId: 'metallforpackningar', icon: '🥫', iconId: 'paint-can-empty', category: 'Metallförpackningar' },

	{ name: 'Toalettstol', targetId: 'porslin_keramik', icon: '🚽', iconId: 'toilet', category: 'Porslin & Keramik' },
	{ name: 'Trasig tallrik', targetId: 'porslin_keramik', icon: '🍽️', iconId: 'plate', broken: true, category: 'Porslin & Keramik' },
	{ name: 'Kaffekopp', targetId: 'porslin_keramik', icon: '☕', iconId: 'cup', category: 'Porslin & Keramik' },
	{ name: 'Lerkruka', targetId: 'porslin_keramik', icon: '🏺', iconId: 'clay-pot', category: 'Porslin & Keramik' },
	{ name: 'Kakel', targetId: 'porslin_keramik', icon: '⬜', iconId: 'tile', category: 'Porslin & Keramik' },

	{ name: 'Trasig soffa', targetId: 'stoppade_mobler', icon: '🛋️', iconId: 'sofa', broken: true, category: 'Stoppade möbler' },
	{ name: 'Säng', targetId: 'stoppade_mobler', icon: '🛏️', iconId: 'bed', category: 'Stoppade möbler' },
	{ name: 'Trasig fåtölj', targetId: 'stoppade_mobler', icon: '🛋️', iconId: 'armchair', broken: true, category: 'Stoppade möbler' },
	{ name: 'Laminatgolv', targetId: 'stoppade_mobler', icon: '🪵', iconId: 'laminate', category: 'Stoppade möbler' },
	{ name: 'Tavla', targetId: 'stoppade_mobler', icon: '🖼️', iconId: 'painting', category: 'Stoppade möbler' },

	{ name: 'Gräs', targetId: 'gras_lov', icon: '🌱', iconId: 'grass', category: 'Gräs & Löv' },
	{ name: 'Löv', targetId: 'gras_lov', icon: '🍂', iconId: 'leaves', category: 'Gräs & Löv' },
	{ name: 'Blomma', targetId: 'gras_lov', icon: '🌸', iconId: 'flower', category: 'Gräs & Löv' },
	{ name: 'Fallfrukt', targetId: 'gras_lov', icon: '🍎', iconId: 'apple', category: 'Gräs & Löv' },

	{ name: 'Kvist', targetId: 'ris_grenar', icon: '🌿', iconId: 'twig', category: 'Ris & Grenar' },
	{ name: 'Vedträ', targetId: 'ris_grenar', icon: '🪵', iconId: 'firewood', category: 'Ris & Grenar' },
	{ name: 'Julgran', targetId: 'ris_grenar', icon: '🌲', iconId: 'christmas-tree', category: 'Ris & Grenar' },
	{ name: 'Sly', targetId: 'ris_grenar', icon: '🌿', iconId: 'brushwood', category: 'Ris & Grenar' },

	{ name: 'Tegelsten', targetId: 'sten_grus', icon: '🧱', iconId: 'brick', category: 'Sten, Grus' },
	{ name: 'Gråsten', targetId: 'sten_grus', icon: '🪨', iconId: 'stone', category: 'Sten, Grus' },
	{ name: 'Betongplint', targetId: 'sten_grus', icon: '🪨', iconId: 'concrete', category: 'Sten, Grus' },

	{ name: 'Plastpulka', targetId: 'hardplast', icon: '🛷', iconId: 'sled', category: 'Hårdplast' },
	{ name: 'Skurhink', targetId: 'hardplast', icon: '🪣', iconId: 'bucket', category: 'Hårdplast' },
	{ name: 'Plastkruka', targetId: 'hardplast', icon: '🪴', iconId: 'plastic-pot-terracotta', category: 'Hårdplast' },
	{ name: 'Blomlåda', targetId: 'hardplast', icon: '🪴', iconId: 'flower-box', category: 'Hårdplast' },
	{ name: 'Toalettsits', targetId: 'hardplast', icon: '🚽', iconId: 'toilet-seat', category: 'Hårdplast' },
	{ name: 'Plasthink', targetId: 'hardplast', icon: '🪣', iconId: 'bucket-red', category: 'Hårdplast' },

	{ name: 'Smör', targetId: 'matfett', icon: '🧈', iconId: 'butter', category: 'Matfett' },
	{ name: 'Frityrolja', targetId: 'matfett', icon: '🫙', iconId: 'frying-oil', category: 'Matfett' },
	{ name: 'Matolja', targetId: 'matfett', icon: '🫙', iconId: 'cooking-oil', category: 'Matfett' },

	{ name: 'Dricksglas', targetId: 'ej_atervinningsbart', icon: '🥛', iconId: 'drinking-glass', category: 'Ej återvinningsbart' },
	{ name: 'Aska', targetId: 'ej_atervinningsbart', icon: '💨', iconId: 'ash', category: 'Ej återvinningsbart' },
	{ name: 'Isolering', targetId: 'ej_atervinningsbart', icon: '🧻', iconId: 'insulation', category: 'Ej återvinningsbart' },

	{ name: 'Slipers', targetId: 'impregnerat_tra', icon: '🪵', iconId: 'sleepers', category: 'Tryckimpregnerat trä' },
	{ name: 'Trallvirke', targetId: 'impregnerat_tra', icon: '🪵', iconId: 'decking', category: 'Tryckimpregnerat trä' },

	{ name: 'Kylskåp', targetId: 'kyl_frys', icon: '🧊', iconId: 'fridge', category: 'Kyl & Frys' },
	{ name: 'Frysbox', targetId: 'kyl_frys', icon: '❄️', iconId: 'freezer-chest', category: 'Kyl & Frys' },

	{ name: 'Spis', targetId: 'vitvaror', icon: '🍳', iconId: 'stove', category: 'Vitvaror' },
	{ name: 'Tvättmaskin', targetId: 'vitvaror', icon: '🫧', iconId: 'washing-machine', category: 'Vitvaror' },

	{ name: 'Gipsskiva', targetId: 'gips', icon: '⬜', iconId: 'gypsum-board', category: 'Gips' },
	{ name: 'Gipsbruk', targetId: 'gips', icon: '🪣', iconId: 'gypsum-mortar', category: 'Gips' },

	{ name: 'Ofärgad flaska', targetId: 'ofargat_glas', icon: '🍾', iconId: 'clear-bottle', category: 'Ofärgat glas' },
	{ name: 'Ofärgad burk', targetId: 'ofargat_glas', icon: '🫙', iconId: 'clear-jar', category: 'Ofärgat glas' },

	{ name: 'Färgad flaska', targetId: 'fargat_glas', icon: '🍾', iconId: 'colored-bottle', category: 'Färgat glas' },
	{ name: 'Färgad burk', targetId: 'fargat_glas', icon: '🫙', iconId: 'colored-jar', category: 'Färgat glas' },

	{ name: 'Fiskespö i plast', targetId: 'fiskeredskap', icon: '🎣', iconId: 'fishing-rod', category: 'Fiskeredskap' },
	{ name: 'Fiskedrag', targetId: 'fiskeredskap', icon: '🪝', iconId: 'fishing-lure', category: 'Fiskeredskap' },
	{ name: 'Fisknät', targetId: 'fiskeredskap', icon: '🕸️', iconId: 'fishing-net', category: 'Fiskeredskap' },
	{ name: 'Trasigt fisknät', targetId: 'fiskeredskap', icon: '🕸️', iconId: 'fishing-net', broken: true, category: 'Fiskeredskap' },

	{ name: 'Lastpall', targetId: 'pallinsamling', icon: '🪵', iconId: 'pallet', category: 'Pallinsamling' },
	{ name: 'Pallkrage', targetId: 'pallinsamling', icon: '🪵', iconId: 'pallet-collar', category: 'Pallinsamling' },

	{ name: 'Balkongdörr med karm', targetId: 'planglas', icon: '🚪', iconId: 'balcony-door', category: 'Planglas' },
	{ name: 'Fönster med karm', targetId: 'planglas', icon: '🪟', iconId: 'window-frame', category: 'Planglas' },
	{ name: 'Fönsterglas', targetId: 'planglas', icon: '🪟', iconId: 'glass-pane', category: 'Planglas' },
	{ name: 'Spegelglas', targetId: 'planglas', icon: '🪞', iconId: 'mirror', category: 'Planglas' },
	{ name: 'Glasskiva', targetId: 'planglas', icon: '🪟', iconId: 'glass-pane', category: 'Planglas' },
	{ name: 'Trasigt fönster', targetId: 'planglas', icon: '🪟', iconId: 'window-frame', broken: true, category: 'Planglas' },

	{ name: 'Stubbe', targetId: 'stubbar_rotter', icon: '🪵', iconId: 'stump', category: 'Stubbar & Rötter' },
	{ name: 'Rot', targetId: 'stubbar_rotter', icon: '🪵', iconId: 'root', category: 'Stubbar & Rötter' },

	{ name: 'Pantburk', targetId: 'storpantarmaskin', icon: '🥫', iconId: 'pant-can', category: 'Storpantarmaskin' },
	{ name: 'PET-flaska med pant', targetId: 'storpantarmaskin', icon: '🧴', iconId: 'pant-bottle', category: 'Storpantarmaskin' },

	{ name: 'Asfalt', targetId: 'asfalt', icon: '🪨', iconId: 'asphalt', category: 'Asfalt' }
];
