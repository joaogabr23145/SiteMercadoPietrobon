import { ValidationStatus } from './supabase';

const RECENT_DAYS_THRESHOLD = 90;

function isRecentDate(dateString: string | null | undefined): boolean {
  if (!dateString) return false;
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return false;
  const diffDays = (Date.now() - date.getTime()) / (1000 * 60 * 60 * 24);
  return diffDays <= RECENT_DAYS_THRESHOLD;
}

export function generateSlug(name: string): string {
  const baseSlug = name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim();
  return `${baseSlug}-${Date.now().toString(36)}`;
}

export function validateProduct(productData: {
  descricao: string;
  oferta?: string | number | null;
  venda: string | number;
  estAtual: string | number;
  dtaVenda?: string | null;
  dtaCompra?: string | null;
}): {
  isValid: boolean;
  validationStatus: ValidationStatus;
  validationNotes: string;
  salePrice: number;
  offerPrice: number | null;
  currentStock: number;
} {
  const { oferta, venda, estAtual, dtaVenda, dtaCompra } = productData;

  const parseNum = (v: string | number | null | undefined) =>
    typeof v === 'string' ? parseFloat(v.replace(',', '.')) : (v ?? 0);

  const salePrice    = parseNum(venda);
  const offerPrice   = oferta ? parseNum(oferta) : null;
  const currentStock = parseNum(estAtual);

  if (!salePrice || salePrice <= 0 || isNaN(salePrice)) {
    return {
      isValid: false,
      validationStatus: 'rejected',
      validationNotes: 'Produto REJEITADO: Não possui preço de venda válido',
      salePrice: 0, offerPrice: null, currentStock: currentStock || 0
    };
  }

  const hasRecentSale     = isRecentDate(dtaVenda);
  const hasRecentPurchase = isRecentDate(dtaCompra);
  const hasRecentActivity = hasRecentSale || hasRecentPurchase;
  const isOutOfStock      = !currentStock || currentStock <= 0;

  if (!hasRecentActivity && isOutOfStock) {
    return {
      isValid: false,
      validationStatus: 'rejected',
      validationNotes: 'Produto REJEITADO: Sem venda/compra recente e sem estoque',
      salePrice, offerPrice, currentStock
    };
  }

  if (!hasRecentActivity && !isOutOfStock) {
    return {
      isValid: true,
      validationStatus: 'approved',
      validationNotes: 'Produto APROVADO: Com estoque disponível',
      salePrice, offerPrice, currentStock
    };
  }

  if (isOutOfStock && hasRecentActivity) {
    return {
      isValid: false,
      validationStatus: 'pending_analysis',
      validationNotes: `Produto EM ANÁLISE: Estoque zerado mas com ${hasRecentSale ? 'venda recente' : 'compra recente'}. Aguarda reposição.`,
      salePrice, offerPrice, currentStock
    };
  }

  return {
    isValid: true,
    validationStatus: 'approved',
    validationNotes: `Produto APROVADO: ${hasRecentSale ? 'Venda recente. ' : ''}${hasRecentPurchase ? 'Compra recente. ' : ''}Estoque disponível.`.trim(),
    salePrice, offerPrice, currentStock
  };
}

const SUBCATEGORY_MAP: Record<string, Array<[string[], string]>> = {

  // ═══════════════════════════════════════
  // AÇOUGUE
  // ═══════════════════════════════════════
  acougue: [
    [['bovina','bovino','patinho','maminha','alcatra','contrafile','contra file','picanha','fraldinha','coxao','acem','paleta bov','musculo','cupim','file mignon','filet mignon','carne bov','carne moida','t-bone','costela bov','lagarto','chuleta','acem','chambari','dedinho','lombao','muxiba','ossadinha','osso ','nervo','homogeneizada','paleta '], 'carnes-bovinas'],
    [['suina','suino','lombo suino','bisteca','pernil','paleta suina','barriga suina','costelinha','costela suina','panceta','torresmo','linguica artesanal','toscana','calabresa artesanal'], 'carnes-suinas'],
    [['frango','peito de frango','coxa','sobrecoxa','asa de frango','coxinha da asa','meio frango','file de frango','peru','chester','pato','codorna','galinha','carcaca','tulipa','miudo de frango','moela'], 'aves'],
    [['peixe','tilapia','salmao','merluza','bacalhau','sardinha','atum','camarao','corvina','pescada','panga','polvo','lula','marisco','mapara','pintado','tambaqui','piramutaba','dourada','barbado','caranha','pirarara','mandira','lambari','surimi','kani'], 'peixes'],
    [['figado','miudo','buchada','dobradinha','rabada','mocoto','perca','lingua','rim '], 'miudos'],
    [['linguica','salsicha','salame','mortadela','calabresa','paio','bacon','pepperoni','blanquet','apresuntado','copa','presunto'], 'embutidos'],
    [['almondega','almondegas','quibe','hamburguer','burger','burguer','espetinho','bife a role','kafta'], 'preparados-temperados'],
    [['kit ','entrada ','temperado','tempero pronto'], 'outros-acougue'],
  ],

  // ═══════════════════════════════════════
  // MERCEARIA
  // ═══════════════════════════════════════
  mercearia: [
    [['arroz'], 'arroz'],
    [['feijao','lentilha','grao de bico','canjica','fradinho','mulatinho'], 'feijao'],
    [['farinha de trigo','farinha de mandioca','fuba','amido','farinha de rosca','aveia','polvilho','semola','farinha '], 'farinhas'],
    [['macarrao','espaguete','parafuso','penne','fusilli','talharim','lasanha','massa ','nhoque'], 'massas'],
    [['acucar','adocante','stevia'], 'acucar'],
    [['sal refinado','sal grosso','sal '], 'sal'],
    [['azeite'], 'azeites'],
    [['oleo de soja','oleo de milho','oleo de girassol','oleo vegetal','gordura vegetal','banha','oleo '], 'oleos'],
    [['azeitona'], 'azeitonas'],
    [['tempero','colorau','pimenta','alho desidrat','cebola desidrat','chimichurri','sazon','maggi','knorr','aromatizante'], 'temperos'],
    [['ketchup','catchup','mostarda','maionese','vinagre','shoyu','molho ingles','molho de tomate','extrato de tomate','molho shoyu','molho barbecue','molho worcester'], 'molhos-condimentos'],
    [['cafe ','cappuccino','cafe solevel','cafe grao'], 'cafes'],
    [['achocolatado em po','nescau','toddy','ovomaltine','milo'], 'achocolatados-po'],
    [['leite em po','leite ninho','leite condensado po'], 'leite-po'],
    [['milho verde','milho lata','ervilha lata','atum lata','sardinha lata','palmito','seleta','enlatado','conserva '], 'enlatados'],
    [['chocolate barra','chocolate ao leite','chocolate meio amargo','bombom'], 'chocolates'],
    [['bala ','goma ','drops','pastilha','pirulito','chiclete'], 'balas-doces'],
    [['pacoca','pe de moleque','doce de leite','geleia','mel ','compota','marmelada'], 'doces-regionais'],
    [['biscoito doce','bolacha doce','wafer','cookie','recheado','negresco','oreo','passatempo'], 'biscoitos-doces'],
    [['biscoito salgado','bolacha salgada','cream cracker','maizena','club social','cracker','agua e sal'], 'biscoitos-salgados'],
    [['salgadinho','batata chips','batata palha','snack','amendoim','castanha','pipoca','doritos','cheetos','ruffles','elma chips'], 'salgadinhos'],
    [['granola','cereal','muesli','flocos de milho','sucrilhos','corn flakes','aveia em flocos'], 'cereais'],
    [['gelatina','pudim','mousse','sagu','flan'], 'sobremesas-po'],
    [['sopa ','caldo ','canja ','creme de cebola'], 'sopas-caldos'],
    [['coco ralado','amendoa','nozes','passas','frutas cristalizadas'], 'confeitaria-ingredientes'],
  ],

  // ═══════════════════════════════════════
  // BEBIDAS
  // ═══════════════════════════════════════
  bebidas: [
    [['cerveja','chopp','choop','long neck','heineken','brahma','skol','itaipava','corona','budweiser','antarctica','original','stella','eisenbahn','bud','amstel'], 'cervejas'],
    [['vinho','rose','espumante','prosecco','champagne','sangria','cabernet','merlot','chardonnay'], 'vinhos'],
    [['whisky','whiskey','jack daniels','red label','black label','chivas','ballantines','johnnie'], 'whiskys'],
    [['vodka','cachaca','rum','tequila','gin','conhaque','brandy','licor','destilado','pinga','51','velho barreiro','smirnoff','absolut','campari'], 'destilados'],
    [['agua de coco','agua-de-coco','kero coco','sococo','coco gelado'], 'aguas-de-coco'],
    [['agua mineral','agua sem gas','agua com gas','minalba','crystal','bonafont','indaia','sao lourenco','agua natural'], 'aguas'],
    [['energetico','red bull','monster','burn','bang','tnt','flying horse','baly'], 'energeticos'],
    [['gatorade','powerade','marathon','isotonico','repositor'], 'isotonicos'],
    [['refri','refrigerante','coca','guarana','soda','fanta','sprite','pepsi','limonada','tonica','schweppes','itubaina','kuat','h2oh'], 'refrigerantes'],
    [['suco','nectar','del valle','tropicana','sufresh','tang','clight','ades','do bem','natural one','maguary'], 'sucos'],
    [['cha ','infusao','mate ','erva mate','leao','matte'], 'chas'],
    [['achocolatado liquido','nescau liquido','toddy pronto','toddynho','danoninho liquido'], 'achocolatados-liquidos'],
  ],

  // ═══════════════════════════════════════
  // FRIOS E LATICÍNIOS
  // ═══════════════════════════════════════
  'frios-laticinios': [
    [['queijo','mucarela','mussarela','provolone','parmesao','prato','gouda','brie','gorgonzola','ricota','minas','coalho','frescal','colonial','cheddar','gruyere'], 'queijos'],
    [['leite integral','leite desnatado','leite semidesnatado','leite uht','leite longa vida','leite zero','leite sem lactose'], 'leites'],
    [['creme de leite','leite condensado','moca','nestle creme','piracanjuba creme','italac creme'], 'creme-leite-condensado'],
    [['bebida lactea','yakult','yakult','activia beber','actimel'], 'bebidas-lacteas'],
    [['iogurte','coalhada','danone','activia','danoninho','grego','yopro'], 'iogurtes'],
    [['manteiga','margarina','creme vegetal','becel','qualy'], 'manteiga-margarina'],
    [['requeijao','catupiry','creme culinario','philadelphia','cream cheese'], 'requeijao-cremosos'],
    [['presunto','apresuntado','blanquet','peito de peru','copa fatiada'], 'frios-fatiados'],
    [['sorvete','gelado','picole','frozen','sorbet'], 'sorvetes'],
  ],

  // ═══════════════════════════════════════
  // PERFUMARIA / LIMPEZA
  // ═══════════════════════════════════════
  perfumaria: [
    [['shampoo','condicionador','creme de cabelo','mascara capilar','fixador','gel cabelo','tintura cabelo','serum capilar','finalizador'], 'shampoos-condicionadores'],
    [['pasta de dente','creme dental','escova de dente','fio dental','enxaguante bucal','antisseptico bucal'], 'higiene-bucal'],
    [['absorvente','protetor diario','calcinha descartavel'], 'absorventes'],
    [['papel higienico','papel toalha','guardanapo'], 'papeis'],
    [['sabonete liquido','sabonete barra','sabonete em barra','sabonete glicerina','dove sabonete','lux sabonete'], 'sabonetes'],
    [['desodorante','antitranspirante','roll-on','aerosol deod'], 'desodorantes'],
    [['perfume','colonia','body splash','deo colonia'], 'perfumes'],
    [['fralda','pampers','huggies','fralda descartavel'], 'fraldas'],
    [['cotonete','algodao','curativo','band aid','gaze'], 'primeiros-socorros'],
    [['sabao em po','sabao liquido','omo','ariel','ype','tixan','assim','brilhante','lava roupas'], 'lava-roupas'],
    [['amaciante','downy','comfort','yupi','quanto mais'], 'amaciantes'],
    [['detergente','lava loucas','lava louca','ype loucas','minuano'], 'lava-loucas'],
    [['agua sanitaria','cloro','desinfetante','pinho sol','lysoform'], 'desinfetantes'],
    [['limpador multiuso','flash limp','veja','ajax','cif','mr musculo'], 'limpadores'],
    [['esponja','bucha','palha de aco','bombril','assolan'], 'esponjas-limpeza'],
    [['saco de lixo','sacola','papel aluminio','filme pvc','pote descartavel','copo descartavel','pratinho descartavel'], 'descartaveis'],
  ],

  // ═══════════════════════════════════════
  // HORTIFRUTI
  // ═══════════════════════════════════════
  hortifruti: [
    [['maca','banana','laranja','uva','manga','abacaxi','melancia','melao','morango','mamao','pera','pessego','limao','abacate','coco','maracuja','goiaba','kiwi','cereja','ameixa','nectarina','framboesa'], 'frutas'],
    [['alface','couve','espinafre','rucula','agriao','repolho','brocolis','couve-flor','cenoura','batata','abobrinha','pepino','tomate','beterraba','cebola','alho','inhame','mandioca','aipim','batata doce','jiló','quiabo','pimentao','berinjela','chuchu','vagem'], 'verduras-legumes'],
    [['salada pronta','legumes cortados','fruta cortada','mix salada','processado hortifruti'], 'processados-hortifruti'],
  ],

  // ═══════════════════════════════════════
  // BAZAR
  // ═══════════════════════════════════════
  bazar: [
    [['panela','frigideira','wok','caldeirão','assadeira','forma de bolo','forma ','grelha','escorredor','coador','peneira','colher de pau','espatula','concha','pegador','ralador','abridor','saca-rolhas','faca ','tábua de corte','tábua','pilão'], 'utensilios-cozinha'],
    [['vassoura','rodo','mop','balde','pá de lixo','escova sanitária','escova de roupa','cabide','pregador','cesto','armação','gancho'], 'utensilios-limpeza'],
    [['pilha','vela','isqueiro','lampada','fita adesiva','barbante','prego','parafuso','cola','cadeado'], 'utilidades'],
    [['prato','copo','taça','caneca','tigela','bowl','jarra','saladeira','sopeira'], 'mesa-servir'],
  ],

  // ═══════════════════════════════════════
  // PADARIA E CONFEITARIA
  // ═══════════════════════════════════════
  'padaria-confeitaria': [
    [['pao frances','pao de forma','pao integral','pao de queijo','pao de hot dog','pao de hamburguer','pao doce','pao sovado','pao caseiro','bisnaguinha','pao '], 'paes'],
    [['bolo ','bolo de chocolate','bolo de cenoura','bolo de fubá','bolo de banana','bolo de laranja','pão de mel'], 'bolos'],
    [['torta ','quiche','torta salgada','torta doce'], 'tortas'],
    [['brigadeiro','beijinho','cajuzinho','docinho','trufa','bombom confeitaria','doce de festa'], 'doces-confeitaria'],
    [['sorvete artesanal','mousse ','pavê','pudim artesanal','sobremesa artesanal'], 'sobremesas'],
    [['coxinha','kibe','risole','esfiha','esfirra','pastel','empadao','empadinha','mini pizza','pão recheado','salgado '], 'salgados'],
    [['broa','cucas','biscoito artesanal','rosquinha','sequilho','quitanda','pé de moleque artesanal'], 'quitandas'],
  ],
};

export function determineSubcategory(productName: string, mainCategory: string): string | null {
  const name = productName
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

  const rules = SUBCATEGORY_MAP[mainCategory];
  if (!rules) return null;

  for (const [keywords, slug] of rules) {
    for (const kw of keywords) {
      if (name.includes(kw)) return slug;
    }
  }
  return null;
}