import type { ConceptMap } from "../types";

export const nodejs = {
  "npm-e-pacotes": {
    slug: "npm-e-pacotes",
    title: "npm e package.json",
    domain: "back-end",
    track: "nodejs",
    aliases: ["npm", "package.json", "package-lock.json", "Dependência"],
    keywords: ["instalar", "pacote", "script", "versão", "semver", "node_modules", "começar"],
    summary: "O arquivo que descreve um projeto Node.js e a ferramenta que instala o que ele usa.",
    visual: {
      type: "fluxo",
      steps: [
        { title: "package.json", detail: "Lista scripts e dependências." },
        { title: "npm install", detail: "Baixa os pacotes e grava as versões exatas." },
        { title: "node_modules", detail: "A pasta de onde o Node.js os carrega." },
      ],
    },
    visualCaption: "Versione os dois arquivos JSON. A pasta `node_modules` fica fora do Git.",
    whatItIs: ["O npm é o gerenciador de pacotes que acompanha o Node.js. O `package.json` guarda o nome do projeto, os comandos e as dependências. O `package-lock.json` guarda a versão exata de cada pacote instalado."],
    problem: ["Copiar bibliotecas à mão torna impossível saber a versão em uso. Com os dois arquivos, qualquer pessoa instala o mesmo conjunto e roda os mesmos comandos."],
    howItWorks: [
      "`npm init -y` cria o `package.json`.",
      "`npm install pacote` instala e registra a dependência.",
      "`npm install -D pacote` registra algo usado só no desenvolvimento.",
      "`npm run nome` executa um comando da seção `scripts`.",
    ],
    whenToUse: ["Em todo projeto Node.js, desde o primeiro arquivo.", "`npm ci` em servidores e pipelines, para instalar exatamente o que está no lock."],
    limitations: ["Cada pacote traz outros consigo. Avalie se a dependência compensa.", "Pacotes podem executar código na instalação. Instale só o que você reconhece.", "`^1.4.0` aceita qualquer versão 1.x mais nova. O lock é o que fixa a escolha."],
    example: {
      intro: "Crie um projeto, defina o comando `start` e execute-o.",
      samples: [{ language: "Bash", code: `mkdir loja && cd loja
npm init -y > /dev/null
npm pkg set type=module scripts.start="node index.js"

echo 'console.log("Loja no ar");' > index.js
npm start --silent` }],
      result: "Loja no ar",
      explanation: "`type=module` permite usar `import` nos arquivos `.js`. `npm start` é o atalho de `npm run start`.",
    },
    commonMistake: {
      title: "Apagar o lock para resolver um conflito",
      description: "Isso atualiza todas as dependências indiretas de uma vez e pode trazer defeitos sem relação com a sua mudança. Resolva o conflito no `package.json` e rode `npm install`.",
    },
    related: ["modulos-es", "servidor-http-no-node", "workflow-do-github-actions"],
  },
  "servidor-http-no-node": {
    slug: "servidor-http-no-node",
    title: "Servidor HTTP no Node.js",
    domain: "back-end",
    track: "nodejs",
    aliases: ["createServer", "node:http"],
    keywords: ["servidor", "requisição", "resposta", "porta", "API", "Express"],
    summary: "Um processo que escuta uma porta e executa uma função para cada requisição recebida.",
    visual: {
      type: "fluxo",
      steps: [
        { title: "Requisição", detail: "`GET /saude` chega à porta 3000." },
        { title: "Callback", detail: "Lê método e caminho e decide o que fazer." },
        { title: "Resposta", detail: "Status, cabeçalhos e corpo em JSON." },
      ],
    },
    visualCaption: "O mesmo processo atende várias conexões, alternando entre elas enquanto espera.",
    whatItIs: ["O módulo `node:http`, incluído no Node.js, cria servidores sem instalar nada. Frameworks como Express, Fastify e NestJS partem dessa base e acrescentam rotas, validação e organização."],
    problem: ["Uma aplicação precisa receber pedidos pela rede, interpretá-los e responder no formato que o cliente espera, sem parar de atender os demais."],
    howItWorks: [
      "`createServer` recebe a função que trata cada requisição.",
      "`listen` abre a porta e mantém o processo ativo.",
      "O objeto da requisição traz método, caminho e cabeçalhos. O corpo chega aos poucos, como stream.",
      "A resposta termina com `end`. Sem ele, o cliente continua esperando.",
    ],
    whenToUse: ["Aprender o que os frameworks fazem.", "Serviços muito pequenos, como uma rota de verificação de saúde."],
    limitations: ["Rotas, validação e leitura do corpo ficam por sua conta.", "Um cálculo pesado bloqueia todas as conexões do processo.", "Em produção, HTTPS costuma ser tratado por um proxy ou balanceador à frente."],
    example: {
      intro: "Um servidor com uma rota e resposta 404 para as demais.",
      samples: [{ language: "TypeScript", external: true, code: `import { createServer } from "node:http";

const servidor = createServer((requisicao, resposta) => {
  const encontrada = requisicao.method === "GET" && requisicao.url === "/saude";
  const corpo = encontrada ? { status: "ok" } : { erro: "não encontrado" };

  resposta.writeHead(encontrada ? 200 : 404, {
    "Content-Type": "application/json",
  });
  resposta.end(JSON.stringify(corpo));
});

servidor.listen(3000);` }],
      result: "GET /saude → 200 {\"status\":\"ok\"}\nGET /outra → 404 {\"erro\":\"não encontrado\"}",
      explanation: "A função roda uma vez por requisição. O processo segue ativo porque a porta continua aberta.",
    },
    commonMistake: {
      title: "Usar funções síncronas ao atender requisições",
      description: "`readFileSync` para o processo inteiro até o arquivo ser lido, e todas as outras conexões esperam. Dentro de uma requisição, use as versões assíncronas.",
      sample: { language: "TypeScript", code: `// Bloqueia todas as conexões durante a leitura
const pagina = readFileSync("pagina.html");` },
    },
    related: ["http", "event-loop", "streams"],
  },
  streams: {
    slug: "streams",
    title: "Streams",
    domain: "back-end",
    track: "nodejs",
    aliases: ["Stream", "Fluxo de dados", "pipeline"],
    keywords: ["memória", "arquivo grande", "backpressure", "chunk", "buffer"],
    summary: "Processam dados em pedaços, à medida que chegam, sem carregar tudo na memória.",
    visual: {
      type: "fluxo",
      steps: [
        { title: "Leitura", detail: "Um pedaço do arquivo por vez." },
        { title: "Transformação", detail: "Compacta cada pedaço." },
        { title: "Escrita", detail: "Grava e sinaliza se precisa de uma pausa." },
      ],
    },
    visualCaption: "Se a escrita fica lenta, a leitura espera. Esse controle se chama backpressure.",
    whatItIs: ["Um stream representa uma sequência de dados que chega ao longo do tempo. No Node.js, arquivos, requisições e respostas HTTP podem ser tratados assim."],
    problem: ["Ler um arquivo de 5 GB inteiro para depois enviá-lo exigiria muita memória. Com streams, o consumo depende do tamanho dos pedaços, não do arquivo."],
    howItWorks: [
      "Um stream de leitura entrega pedaços de dados.",
      "Streams de transformação recebem um pedaço e devolvem outro.",
      "Um stream de escrita consome os pedaços e avisa quando está cheio.",
      "`pipeline` liga as partes, controla o ritmo e encerra tudo se houver erro.",
    ],
    whenToUse: ["Arquivos grandes, upload e download.", "Compactar ou converter dados durante o envio.", "Mostrar resultados parciais antes do fim."],
    limitations: ["Para dados pequenos, ler tudo de uma vez é mais simples.", "Um pedaço pode cortar uma linha ou caractere ao meio. A transformação precisa prever isso.", "Operações que exigem o conjunto inteiro, como ordenar, não se beneficiam tanto."],
    example: {
      intro: "Um gerador produz pedaços, uma etapa transforma e outra acumula.",
      samples: [{ language: "TypeScript", external: true, code: `import { pipeline } from "node:stream/promises";

async function* ler() {
  yield "olá, ";
  yield "streams";
}

async function* maiusculas(origem: AsyncIterable<string>) {
  for await (const pedaco of origem) {
    yield pedaco.toUpperCase();
  }
}

await pipeline(ler, maiusculas, async (origem) => {
  for await (const pedaco of origem) {
    console.log(pedaco);
  }
});` }],
      result: "OLÁ, \nSTREAMS",
      explanation: "Cada pedaço passa pelas três etapas antes de o seguinte ser necessário. Com arquivos, as pontas seriam `createReadStream` e `createWriteStream`.",
    },
    commonMistake: {
      title: "Ligar streams com pipe sem tratar erros",
      description: "`pipe` não repassa erros nem fecha os outros streams quando um falha, o que pode deixar arquivos abertos. Prefira `pipeline`.",
      sample: { language: "TypeScript", code: `// Um erro na leitura não encerra a escrita
leitura.pipe(gzip).pipe(escrita);` },
    },
    related: ["servidor-http-no-node", "event-loop", "programacao-funcional"],
  },
  "variaveis-de-ambiente": {
    slug: "variaveis-de-ambiente",
    title: "Variáveis de ambiente",
    domain: "back-end",
    track: "nodejs",
    aliases: ["process.env", "dotenv", ".env"],
    keywords: ["configuração", "segredo", "senha", "ambiente", "produção"],
    summary: "Configurações fornecidas de fora do código, que mudam entre desenvolvimento e produção.",
    visual: {
      type: "comparacao",
      columns: [
        { title: "Desenvolvimento", items: ["`PORTA=3000`", "Banco local"] },
        { title: "Produção", items: ["`PORTA=8080`", "Banco gerenciado"] },
        { title: "Código", items: ["O mesmo nos dois ambientes."] },
      ],
    },
    visualCaption: "O código lê o nome. O ambiente decide o valor.",
    whatItIs: ["Variáveis de ambiente são pares de nome e valor que o sistema entrega ao processo quando ele inicia. No Node.js, ficam em `process.env`."],
    problem: ["Escrever endereço do banco e senhas no código obriga a mudar o programa para cada ambiente e expõe segredos a quem tem acesso ao repositório."],
    howItWorks: [
      "O ambiente define os valores antes de iniciar o processo.",
      "O código lê `process.env.NOME`, que é sempre texto ou `undefined`.",
      "Valores obrigatórios devem ser verificados na inicialização.",
      "Em desenvolvimento, um arquivo `.env` pode ser carregado com `node --env-file=.env`.",
    ],
    whenToUse: ["Portas, endereços e níveis de log.", "Credenciais, de preferência entregues por um cofre de segredos."],
    limitations: ["Não há tipos: números e booleanos precisam ser convertidos.", "Mudanças só valem quando o processo reinicia.", "Podem aparecer em logs e diagnósticos. Para segredos críticos, use um serviço próprio."],
    example: {
      intro: "Uma função valida a configuração e falha cedo se algo estiver errado.",
      samples: [{ language: "TypeScript", code: `function lerPorta(ambiente: Record<string, string | undefined>): number {
  const porta = Number(ambiente.PORTA ?? "3000");
  if (!Number.isInteger(porta) || porta < 1 || porta > 65535) {
    throw new Error("PORTA deve ser um inteiro entre 1 e 65535");
  }
  return porta;
}

console.log(lerPorta({}));
console.log(lerPorta({ PORTA: "8080" }));
try {
  lerPorta({ PORTA: "abc" });
} catch (erro) {
  console.log((erro as Error).message);
}` }],
      result: "3000\n8080\nPORTA deve ser um inteiro entre 1 e 65535",
      explanation: "Na aplicação, a chamada seria `lerPorta(process.env)`. Receber o ambiente como parâmetro facilita o teste.",
    },
    commonMistake: {
      title: "Enviar o arquivo .env ao repositório",
      description: "Mesmo removido depois, o segredo continua no histórico. Inclua `.env` no `.gitignore`, publique um `.env.example` sem valores e, se houver vazamento, troque a credencial.",
    },
    related: ["conteineres", "iam-na-aws", "servidor-http-no-node"],
  },
} satisfies ConceptMap;
