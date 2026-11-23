/**
 * Nomes de tabelas da plataforma.
 *
 * O Supabase compartilhado já contém o banco do Enrico. Por isso TODA
 * estrutura criada pela plataforma usa o prefixo `mixium_` (tabelas, tipos,
 * funções, políticas e índices). Nunca referencie nomes soltos no código:
 * importe daqui.
 */
export const TABLES = {
  profiles: "mixium_profiles",
  tools: "mixium_tools",
  enrico: {
    materials: "MaterialEspecie",
    emissionFactors: "FatorEmissaoMaterial",
    mixes: "Traco",
    mixMaterials: "TracoMaterial",
    productions: "ConcretoProducao",
    strengthSamples: "ConcretoAmostraResistencia",
    createMix: "mixium_create_enrico_traco",
  },
} as const;
