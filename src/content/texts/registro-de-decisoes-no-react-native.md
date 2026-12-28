> [!definicao]
>
> Um **registro de decisão**, ou ADR, é um texto curto que conta **uma** escolha: qual era o problema, o que foi escolhido e o que se perdeu com isso. Fica no repositório, ao lado do código. A ideia geral está em [architecture decision records](/conceitos/architecture-decision-records).

> [!analogia] O diário de bordo
>
> O capitão anota: “14h, mudamos a rota para o sul, havia gelo ao norte”. Três dias depois, quem assume o leme vê o navio longe do caminho reto e pensa em corrigir. **Lê o diário** antes. Descobre o gelo. Sem a anotação, voltaria direto para ele, achando que consertava um erro.

```animacao
diario-rn
```

## O que vale registrar em um aplicativo

As decisões que doem para desfazer. No celular há algumas a mais, porque o que está instalado não volta:

- Expo ou projeto nativo puro.
- Onde os dados ficam no aparelho. Trocar depois exige [migrar o celular de cada pessoa](/conceitos/migracoes-do-banco-no-aparelho-no-react-native).
- Versão mínima de Android e de iOS.
- Qual biblioteca de navegação, de estado, de lista.
- O que funciona sem internet e o que não.

Nome de pasta e estilo de aspas não entram. Isso é assunto do lint.

## Um exemplo inteiro

```text docs/decisoes/0007-sacola-no-sqlite.md
# 7. Guardar a sacola no SQLite

Situação: aceita em 28/12/2026

## Problema
A sacola fica no AsyncStorage, em um texto só. Cada toque em "+" regrava
tudo. E o histórico de encomendas, que vem aí, precisa de busca.

## Decisão
Usar expo-sqlite para sacola e histórico. O AsyncStorage continua com
preferências pequenas.

## O que descartamos
- MMKV: rápido, mas não faz busca.
- WatermelonDB: resolve, e traz sincronização que não vamos usar.

## Consequências
+ Busca no histórico e gravação de um item por vez.
- Passamos a ter migrações de banco. Testar a cada versão.
- Quem atualizar precisa ter a sacola antiga copiada na primeira abertura.

## Quando rever
Se a sacola precisar aparecer em dois aparelhos ao mesmo tempo.
```

Duas partes costumam faltar, e são as que mais ajudam. **O que descartamos** evita que alguém refaça a mesma pesquisa. **Quando rever** transforma “sempre foi assim” em uma pergunta com resposta.

## Como manter vivo

1. O arquivo entra na **mesma** proposta de mudança do código. Quem revisa um, revisa o outro.
2. O número só cresce. Mudou de ideia? Escreva o 12, e no 7 ponha “substituída pela 12”.
3. No ponto do código que parece estranho, deixe a pista: `// ver docs/decisoes/0007`.

> [!sim] Escrever enquanto a dúvida existe
>
> Se vocês discutiram por mais de meia hora, já têm o texto. Anote antes que vire “acho que foi por causa de…”.

> [!nao] Registro depois do fato, para enfeitar
>
> Um texto que só elogia a escolha não serve. Se não há nada na lista de perdas, falta honestidade ou não era uma decisão.

> [!atencao] Registro não é regra eterna
>
> A decisão 7 foi boa com o que se sabia naquele dia. Quem a encontra dois anos depois não precisa obedecer. Precisa **ler o motivo** e ver se ele ainda vale.
