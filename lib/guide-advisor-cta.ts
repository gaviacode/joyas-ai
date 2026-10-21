import type { AdvisorContext } from "@/lib/advisor";

export type GuideAdvisorCtaContent = {
  title: string;
  description: string;
  buttonLabel: string;
  context: AdvisorContext;
};

export type GuideAdvisorCtas = {
  early: GuideAdvisorCtaContent;
  middle: GuideAdvisorCtaContent;
  final: GuideAdvisorCtaContent;
};

/**
 * Editorial CTA copy for Spanish guides where the reader is actively comparing
 * options. Keeping it here lets content evolve without adding slug checks to
 * presentation components.
 */
export const spanishGuideAdvisorCtas: Record<string, GuideAdvisorCtas> = {
  "tipos-de-collares": {
    early: { title: "¿Estás intentando elegir un collar?", description: "Cuéntanos para quién es, la ocasión y tu presupuesto; el asesor te ayudará a acotar opciones.", buttonLabel: "Ayúdame a elegir", context: { jewelryType: "collar", topic: "El usuario está considerando un collar" } },
    middle: { title: "¿Cuál de estos collares encaja mejor con la persona a la que quieres regalar?", description: "Dinos su estilo, la ocasión y tu presupuesto para comparar opciones con más criterio.", buttonLabel: "Ayúdame a elegir con IA", context: { jewelryType: "collar", topic: "El usuario está considerando un collar" } },
    final: { title: "¿Todavía no sabes qué collar elegir?", description: "Cuéntanos para quién es, la ocasión y cuánto quieres gastar. El asesor de Joyas.ai te ayudará a reducir las opciones.", buttonLabel: "Encontrar mi joya", context: { jewelryType: "collar", topic: "El usuario está considerando un collar" } },
  },
  "tipos-de-anillos": {
    early: { title: "¿Estás valorando un anillo?", description: "Dinos la ocasión y las pistas que tengas sobre estilo y presupuesto.", buttonLabel: "Ayúdame a elegir", context: { jewelryType: "anillo", topic: "El usuario está considerando un anillo" } },
    middle: { title: "¿Quieres regalar un anillo pero no sabes qué tipo elegir?", description: "Nuestro asesor puede ayudarte según la ocasión, el estilo y tu presupuesto.", buttonLabel: "Ayúdame a elegir con IA", context: { jewelryType: "anillo", topic: "El usuario está considerando un anillo" } },
    final: { title: "¿Aún dudas entre varios tipos de anillo?", description: "Cuéntanos lo que sabes de la ocasión, el estilo y el presupuesto para ordenar las opciones.", buttonLabel: "Encontrar mi joya", context: { jewelryType: "anillo", topic: "El usuario está considerando un anillo" } },
  },
  "diamantes-rosados": {
    early: { title: "¿Estás comparando una joya con piedra rosa?", description: "El asesor puede ayudarte a ordenar materiales, estilo y presupuesto sin sustituir una valoración gemológica.", buttonLabel: "Ayúdame a comparar", context: { topic: "El usuario está considerando una joya con diamante rosa o una piedra rosa" } },
    middle: { title: "¿Buscas una piedra rosa para una joya concreta?", description: "Cuéntanos la pieza, la ocasión y lo que priorizas para comparar alternativas con sentido.", buttonLabel: "Comparar con IA", context: { topic: "El usuario está considerando una joya con diamante rosa o una piedra rosa" } },
    final: { title: "¿Quieres aterrizar tus opciones?", description: "Dinos qué joya buscas, la ocasión y tu presupuesto; el asesor te ayudará a acotar sin asumir datos que no nos hayas dado.", buttonLabel: "Encontrar mi joya", context: { topic: "El usuario está considerando una joya con diamante rosa o una piedra rosa" } },
  },
  "tipos-de-cadenas": {
    early: { title: "¿Estás eligiendo una cadena para un collar o colgante?", description: "Cuéntanos el uso, el estilo y el presupuesto para orientar la comparación.", buttonLabel: "Ayúdame a elegir", context: { jewelryType: "collar", topic: "El usuario está considerando una cadena para collar" } },
    middle: { title: "¿No sabes qué cadena encaja con tu colgante o estilo?", description: "Dinos cómo quieres llevarla y te ayudaremos a valorar el tipo de pieza.", buttonLabel: "Ayúdame a elegir con IA", context: { jewelryType: "collar", topic: "El usuario está considerando una cadena para collar" } },
    final: { title: "¿Quieres decidir la cadena con más seguridad?", description: "Puedes contarnos el uso, el colgante si lo hay y el presupuesto para reducir opciones.", buttonLabel: "Encontrar mi joya", context: { jewelryType: "collar", topic: "El usuario está considerando una cadena para collar" } },
  },
  "collares-segun-escote": {
    early: { title: "¿Estás eligiendo collar para un look concreto?", description: "Cuéntanos el escote, la ocasión y el estilo para recibir una orientación más afinada.", buttonLabel: "Ayúdame a elegir", context: { jewelryType: "collar", topic: "El usuario está eligiendo un collar según el escote" } },
    middle: { title: "¿Quieres saber qué collar elegir para un look concreto?", description: "Cuéntanos la ocasión y el estilo y te proponemos opciones.", buttonLabel: "Ayúdame a elegir con IA", context: { jewelryType: "collar", topic: "El usuario está eligiendo un collar según el escote" } },
    final: { title: "¿Aún no tienes claro el collar para ese escote?", description: "Dinos la prenda, la ocasión y el presupuesto; el asesor te ayudará a reducir posibilidades.", buttonLabel: "Encontrar mi joya", context: { jewelryType: "collar", topic: "El usuario está eligiendo un collar según el escote" } },
  },
  "oro-blanco": {
    early: { title: "¿Estás comparando metales para una joya?", description: "Dinos qué pieza buscas y qué valoras para ordenar las diferencias sin decidir por ti.", buttonLabel: "Ayúdame a decidir", context: { topic: "El usuario está considerando una joya de oro blanco o comparando metales" } },
    middle: { title: "¿Oro blanco, amarillo o rosa?", description: "Dinos para quién es la joya y te ayudamos a decidir qué metal encaja mejor.", buttonLabel: "Comparar con IA", context: { topic: "El usuario está considerando una joya de oro blanco o comparando metales" } },
    final: { title: "¿Todavía dudas entre los tonos de oro?", description: "Cuéntanos la pieza, el estilo y el presupuesto para comparar metales con más contexto.", buttonLabel: "Encontrar mi joya", context: { topic: "El usuario está considerando una joya de oro blanco o comparando metales" } },
  },
  "oro-rosa": {
    early: { title: "¿Estás valorando una joya de oro rosa?", description: "Cuéntanos qué tipo de pieza buscas y qué estilo quieres conseguir.", buttonLabel: "Ayúdame a decidir", context: { topic: "El usuario está considerando una joya de oro rosa o comparando metales" } },
    middle: { title: "¿No sabes si el oro rosa encajará con su estilo?", description: "Descríbenos a la persona y la ocasión.", buttonLabel: "Comparar con IA", context: { topic: "El usuario está considerando una joya de oro rosa o comparando metales" } },
    final: { title: "¿Quieres elegir el tono de oro con más contexto?", description: "Dinos para quién es la joya, la ocasión y tu presupuesto; el asesor te ayudará a reducir las opciones.", buttonLabel: "Encontrar mi joya", context: { topic: "El usuario está considerando una joya de oro rosa o comparando metales" } },
  },
  "tipos-de-pendientes": {
    early: { title: "¿Estás buscando unos pendientes?", description: "Dinos el estilo, la ocasión y el presupuesto para orientar la elección.", buttonLabel: "Ayúdame a elegir", context: { jewelryType: "pendientes", topic: "El usuario está considerando unos pendientes" } },
    middle: { title: "¿Qué tipo de pendientes le quedarían mejor?", description: "Dinos su estilo, edad aproximada, ocasión y presupuesto.", buttonLabel: "Ayúdame a elegir con IA", context: { jewelryType: "pendientes", topic: "El usuario está considerando unos pendientes" } },
    final: { title: "¿Todavía no sabes qué pendientes elegir?", description: "Puedes contarnos para quién son, la ocasión y cuánto quieres gastar para reducir las opciones.", buttonLabel: "Encontrar mi joya", context: { jewelryType: "pendientes", topic: "El usuario está considerando unos pendientes" } },
  },
};
