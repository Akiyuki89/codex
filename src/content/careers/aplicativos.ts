import { shared } from "./shared";
import type { Career } from "./types";

export const aplicativos: Career[] = [
  {
    slug: "desenvolvedor-android",
    title: "Desenvolvedor Android",
    aliases: ["Desenvolvedora Android", "Android Engineer"],
    keywords: ["Kotlin", "Jetpack Compose", "Google Play"],
    summary: "Cria aplicativos para celulares, tablets e relógios Android com as ferramentas nativas.",
    purpose:
      "São milhares de modelos, telas e versões diferentes. A função existe para o aplicativo funcionar bem no aparelho caro e no barato, com a internet falhando.",
    tasks: [
      "Construir telas com Compose",
      "Guardar dados para usar sem internet",
      "Tratar permissões e bateria",
      "Publicar na Google Play",
      "Ler relatórios de falha",
    ],
    entry: "Dá para começar direto em Kotlin. Publique um aplicativo pequeno.",
    path: [
      shared.ferramentas,
      {
        title: "Kotlin",
        goal: "Dominar a linguagem antes da plataforma.",
        steps: ["kotlin-2", "kotlin-3", "kotlin-4", "kotlin-5", "kotlin-7"],
      },
      {
        title: "As peças do Android",
        goal: "Entender como o sistema trata o seu aplicativo.",
        steps: [
          "kotlin-8",
          "activity-e-ciclo-de-vida-em-kotlin",
          "manifesto-e-permissoes-em-kotlin",
          "mudanca-de-configuracao-e-morte-do-processo-em-kotlin",
          "gradle-no-android-e-catalogo-de-versoes",
        ],
      },
      {
        title: "Telas",
        goal: "Construir telas que reagem ao estado.",
        steps: [
          "kotlin-9",
          "funcoes-composable-em-kotlin",
          "elevacao-de-estado-em-kotlin",
          "recomposicao-em-kotlin",
          "navegacao-no-compose",
        ],
      },
      {
        title: "Dados e arquitetura",
        goal: "Separar tela, regra e dados.",
        steps: ["kotlin-11", "kotlin-10", "viewmodel-em-kotlin", "injecao-de-dependencia-com-hilt", "kotlin-12"],
      },
      {
        title: "Publicar e manter",
        goal: "Entregar versões sem susto.",
        steps: ["kotlin-14", "kotlin-15", "kotlin-16", "liberacao-gradual-e-volta-atras-em-kotlin", "kotlin-18"],
        project: "kotlin-18",
      },
    ],
    similar: [
      { career: "desenvolvedor-ios", difference: "o mesmo trabalho no mundo da Apple" },
      { career: "desenvolvedor-mobile-multiplataforma", difference: "escreve uma vez para os dois" },
    ],
  },
  {
    slug: "desenvolvedor-ios",
    title: "Desenvolvedor iOS",
    aliases: ["Desenvolvedora iOS", "iOS Engineer", "Desenvolvedor Swift"],
    keywords: ["Swift", "SwiftUI", "App Store", "iPhone"],
    summary: "Cria aplicativos para iPhone, iPad, relógio e Mac com as ferramentas da Apple.",
    purpose:
      "Quem usa um iPhone espera um certo jeito de deslizar, responder e proteger dados. A função entrega essa experiência e passa pela revisão da loja.",
    tasks: [
      "Construir telas com SwiftUI",
      "Integrar câmera, avisos e pagamentos",
      "Cuidar de memória e bateria",
      "Preparar a revisão da App Store",
      "Ler relatórios de falha",
    ],
    entry: "É preciso um Mac para publicar. Comece por Swift e um aplicativo simples.",
    path: [
      shared.ferramentas,
      {
        title: "Swift",
        goal: "Aprender a linguagem e a segurança dos tipos.",
        steps: ["swift-2", "swift-3", "swift-4", "swift-5", "swift-6", "swift-7"],
      },
      {
        title: "Telas",
        goal: "Construir e navegar com SwiftUI.",
        steps: ["swift-8", "state-e-binding-em-swift", "observable-e-environment-em-swift", "swift-9", "swift-10"],
      },
      {
        title: "Dados e recursos",
        goal: "Trabalhar com rede, disco e aparelho.",
        steps: ["swift-11", "swift-12", "swift-15"],
      },
      {
        title: "Arquitetura",
        goal: "Manter o projeto saudável quando ele cresce.",
        steps: ["swift-13", "mvvm-com-swiftui", "injecao-de-dependencia-em-swift", "swift-14"],
      },
      {
        title: "Publicar e manter",
        goal: "Passar pela revisão e acompanhar.",
        steps: [
          "swift-16",
          "testflight-em-swift",
          "app-store-connect-e-a-revisao-em-swift",
          "motivos-comuns-de-recusa-em-swift",
          "swift-18",
        ],
        project: "swift-18",
      },
    ],
    similar: [
      { career: "desenvolvedor-android", difference: "o mesmo trabalho em outro sistema" },
      { career: "desenvolvedor-mobile-multiplataforma", difference: "escreve uma vez para os dois" },
    ],
  },
  {
    slug: "desenvolvedor-mobile-multiplataforma",
    title: "Desenvolvedor Mobile Multiplataforma",
    aliases: [
      "Desenvolvedor React Native",
      "Desenvolvedor Flutter",
      "Desenvolvedora Mobile",
      "Mobile Engineer",
      "Programador Mobile",
    ],
    keywords: ["React Native", "Flutter", "aplicativo", "Android e iOS"],
    summary: "Escreve um só projeto e entrega aplicativo para Android e iPhone.",
    purpose:
      "Manter dois times para o mesmo aplicativo custa caro. Esta função compartilha a maior parte do código e sabe quando descer para o lado nativo.",
    tasks: [
      "Construir telas que ficam bem nos dois sistemas",
      "Ligar recursos do aparelho",
      "Testar nas duas plataformas",
      "Publicar nas duas lojas",
      "Decidir o que precisa ser nativo",
    ],
    entry: "Escolha um caminho. React Native combina com quem vem da web, e Flutter com quem começa do zero.",
    path: [
      shared.logica,
      shared.ferramentas,
      {
        title: "Caminho React Native",
        goal: "Usar JavaScript e React no celular.",
        steps: ["typescript", "react", "react-native", "expo-router", "react-native-6", "react-native-17"],
        project: "react-native-17",
      },
      {
        title: "Caminho Flutter",
        goal: "Usar Dart e desenhar cada pixel.",
        steps: [
          "flutter-dart",
          "flutter-dart-2",
          "tudo-e-widget-no-flutter",
          "flutter-dart-9",
          "flutter-dart-10",
          "flutter-dart-19",
        ],
        project: "flutter-dart-19",
      },
      {
        title: "Viver no bolso",
        goal: "Tratar internet ruim, avisos e bateria.",
        steps: ["react-native-7", "react-native-8", "flutter-dart-12", "deep-links-e-links-universais-no-react-native"],
      },
      {
        title: "Desempenho e arquitetura",
        goal: "Manter a tela lisa e o projeto organizado.",
        steps: ["react-native-12", "react-native-11", "flutter-dart-14", "flutter-dart-13", "react-native-10"],
      },
      {
        title: "Lojas",
        goal: "Publicar nas duas e acompanhar.",
        steps: ["react-native-15", "flutter-dart-17", "react-native-13", "react-native-14"],
      },
    ],
    similar: [
      { career: "desenvolvedor-android", difference: "vai mais fundo em um sistema" },
      { career: "desenvolvedor-ios", difference: "vai mais fundo no outro" },
    ],
  },
];
