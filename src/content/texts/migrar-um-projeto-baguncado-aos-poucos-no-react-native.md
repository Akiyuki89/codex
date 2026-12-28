> [!definicao]
>
> **Migrar aos poucos** é trocar as partes de um sistema enquanto ele continua no ar. O novo cresce ao lado do velho, assume um pedaço de cada vez, e o velho encolhe até sumir. Os livros chamam isso de *strangler fig*, o nome de uma figueira que cresce em volta de outra árvore.

> [!analogia] O telhado, uma fileira por vez
>
> O telhado está com goteiras, e a família mora na casa. Arrancar tudo de uma vez deixaria todos na chuva por um mês. O telhadista tira **uma fileira**, põe a nova e segue. Toda noite a casa está coberta. Demora mais. Mas, se o dinheiro acabar no meio, o que foi feito **continua valendo**.

```animacao
telhado-rn
```

## Passo 1: pare de piorar

Ligue as [regras de importação](/conceitos/regras-de-importacao-com-eslint-no-react-native) hoje, como erro. O projeto velho vai acusar centenas. O ESLint sabe perdoar os que já existem:

```bash
npx expo lint -- --suppress-all
```

Ele cria um arquivo com a conta de cada perdão:

```json eslint-suppressions.json
{
  "src/favoritas/tela/botao-favorita.tsx": {
    "import/no-restricted-paths": {
      "count": 1
    }
  }
}
```

Guarde-o no Git. Testamos o comportamento:

| O que fizemos | O lint |
| --- | --- |
| Rodar de novo, sem mudar nada | Passa |
| Criar uma violação **nova** | Falha |
| Consertar uma antiga | Falha, e pede `--prune-suppressions` |

A terceira linha surpreende e é boa: ao consertar, você é obrigado a tirar o perdão. O número só desce.

## Passo 2: escolha onde

A pior tela do projeto pode ser uma em que ninguém mexe há dois anos. Deixe-a. Comece por onde a dor e o movimento se encontram:

```bash
git log --since="6 months ago" --name-only --format="" -- src | sort | uniq -c | sort -rn | head
```

É a lista dos arquivos que mais mudaram. O primeiro com mais de trezentas linhas é o candidato.

## Passo 3: fotografe o que ela faz

Vamos usar a [tela que faz tudo](/conceitos/por-que-separar-em-camadas-no-react-native). Antes de mexer, um **teste de caracterização**. Ele não diz o que é certo. Diz o que **acontece hoje**:

```tsx tela-da-sacola.test.tsx
import AsyncStorage from '@react-native-async-storage/async-storage';
import { render, screen, userEvent, waitFor } from '@testing-library/react-native';
import { Alert } from 'react-native';
import { TelaDaSacola } from './tela-da-sacola-antes';

jest.mock('@react-native-async-storage/async-storage', () => ({
  __esModule: true,
  default: { getItem: jest.fn(), removeItem: jest.fn() },
}));

async function fecharCom(preco: number, resposta: { ok: boolean }) {
  jest.mocked(AsyncStorage.getItem).mockResolvedValue(JSON.stringify([{ nome: 'Uva', preco, qtd: 1 }]));
  globalThis.fetch = jest.fn(async () => ({ ...resposta, json: async () => ({ fecha_as: 24 }) }) as Response);
  const alerta = jest.spyOn(Alert, 'alert').mockImplementation(() => {});

  await render(<TelaDaSacola barracaId="7" />);
  await screen.findByText('1 × Uva');
  await userEvent.setup().press(screen.getByText('Fechar encomenda'));
  await waitFor(() => expect(alerta).toHaveBeenCalled());
  return alerta.mock.lastCall?.[0];
}

test('avisa quando está abaixo do mínimo', async () => {
  expect(await fecharCom(9.99, { ok: true })).toBe('O mínimo é R$ 10,00');
});

test('HOJE: com erro no servidor, diz que deu certo (defeito)', async () => {
  expect(await fecharCom(12, { ok: false })).toBe('Encomenda feita!');
});
```

O segundo teste registra um **defeito**, e passa. É de propósito. Ele vai falhar no dia em que alguém consertar, e a mudança será uma escolha, e não um acidente. São testes pela tela, com peças de mentira. São mais longos de escrever, e servem só como rede durante a obra.

## Passo 4: uma peça por vez

Cada linha é uma mudança pequena, que pode ir ao ar sozinha:

**A ordem que dá menos susto**

```fluxo
A conta e o horário saem para uma função pura
A leitura e a gravação saem para um adaptador
O envio sai para outro adaptador, agora conferindo a resposta
Os passos viram um caso de uso
A tela fica só com o desenho
```

Comece pela regra porque ela não toca em nada de fora: recorta, cola, chama. O resultado de cada etapa já foi mostrado nesta trilha: a [regra](/conceitos/por-que-separar-em-camadas-no-react-native), os [adaptadores e a montagem](/conceitos/injecao-de-dependencia-sem-biblioteca-no-react-native), o [caso de uso](/conceitos/entidades-e-casos-de-uso-no-react-native) e a [tela](/conceitos/telas-sem-regra-de-negocio-no-react-native).

No terceiro passo, o teste do defeito falha. Agora ele muda de nome: “com erro no servidor, a sacola continua cheia”.

> [!sim] Duas versões atrás de uma chave
>
> Na parte que mexe com dinheiro, deixe as duas telas no aplicativo e escolha por uma [chave](/conceitos/feature-flags-no-react-native). Libere para 5%. Deu ruim? Volte sem passar pela loja.

## Passo 5: apague o velho

É o passo mais esquecido. Enquanto os dois existem, alguém vai consertar o errado. A migração só acabou quando o arquivo antigo **sumiu**.

## O que não fazer

> [!nao] “Vamos parar três meses e reescrever”
>
> Nesse tempo o velho continua recebendo pedidos, e o novo corre atrás. Cada `if` estranho do código antigo costuma ser um defeito de verdade que alguém já resolveu.

> [!nao] Mudar o comportamento e a estrutura juntos
>
> Se algo quebrar, você não saberá qual das duas foi. Uma mudança **arruma**, outra **altera**.

> [!nao] Migrar por camadas no projeto inteiro
>
> “Este mês, todos os repositórios” deixa o projeto inteiro pela metade. Leve uma funcionalidade de ponta a ponta.

> [!atencao] Dados gravados não migram sozinhos
>
> A versão nova troca `preco` em reais por `centavos`. No celular da pessoa ainda há uma sacola no formato velho. Se o leitor novo não a entende, ela some na atualização. Leia os dois formatos por algumas versões e teste **atualizando por cima**, e não com instalação limpa.
