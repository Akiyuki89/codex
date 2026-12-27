> [!definicao]
>
> Um **formulário em etapas** (*wizard*) divide muitos campos em **telas curtas**, na ordem em que fazem sentido, e **envia tudo no final**.

> [!analogia] O balcão de sanduíches
>
> Primeiro o pão, depois o recheio, depois o molho, e só então o caixa. Ninguém pergunta tudo de uma vez. Você pode voltar e trocar o pão, e o recheio **continua na bandeja**. O pagamento é um só, no fim.

```animacao
balcao-de-sanduiches-react
```

## Uma bandeja para todas as etapas

O erro mais comum é criar um formulário por etapa e depois juntar os pedaços. Use **um** `useForm`, e cada etapa mostra alguns campos dele:

```ts pedido.ts
import { z } from "zod";

export const pedidoSchema = z.object({
  pao: z.string().min(1, "Escolha o pão."),
  recheio: z.string().min(1, "Escolha o recheio."),
  nome: z.string().trim().min(2, "Diga o seu nome."),
});

export type Pedido = z.infer<typeof pedidoSchema>;

export const etapas: { titulo: string; campos: (keyof Pedido)[] }[] = [
  { titulo: "Pão", campos: ["pao"] },
  { titulo: "Recheio", campos: ["recheio"] },
  { titulo: "Seu nome", campos: ["nome"] },
];
```

```tsx Montagem.tsx
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { etapas, pedidoSchema, type Pedido } from "./pedido";

const rotulos = { pao: "Tipo de pão", recheio: "Recheio", nome: "Nome" };

export function Montagem({ enviar }: { enviar: (pedido: Pedido) => Promise<void> }) {
  const [passo, setPasso] = useState(0);
  const titulo = useRef<HTMLHeadingElement>(null);
  const { register, trigger, handleSubmit, formState: { errors, isSubmitting } } =
    useForm<Pedido>({
      resolver: zodResolver(pedidoSchema),
      defaultValues: { pao: "", recheio: "", nome: "" },
    });

  const etapa = etapas[passo];
  const ultima = passo === etapas.length - 1;

  useEffect(() => {
    if (passo > 0) titulo.current?.focus(); // avisa quem ouve a tela
  }, [passo]);

  async function avancar() {
    const certo = await trigger(etapa.campos, { shouldFocus: true });
    if (certo) setPasso(passo + 1);
  }

  return (
    <form
      noValidate
      onSubmit={(evento) => {
        evento.preventDefault();
        if (ultima) void handleSubmit(enviar)(evento);
        else void avancar();
      }}
    >
      <p>Etapa {passo + 1} de {etapas.length}</p>
      <h2 ref={titulo} tabIndex={-1}>{etapa.titulo}</h2>

      {etapa.campos.map((campo) => (
        <div key={campo}>
          <label htmlFor={campo}>{rotulos[campo]}</label>
          <input id={campo} aria-describedby={`${campo}-erro`} {...register(campo)} />
          <p id={`${campo}-erro`} role="alert">{errors[campo]?.message}</p>
        </div>
      ))}

      {passo > 0 && (
        <button type="button" onClick={() => setPasso(passo - 1)}>Voltar</button>
      )}
      <button disabled={isSubmitting}>{ultima ? "Enviar" : "Continuar"}</button>
    </form>
  );
}
```

## O que cada parte resolve

- **`trigger(etapa.campos)`** valida **só** os campos desta etapa. O esquema inteiro só é conferido no envio.
- **Os valores sobrevivem.** Quando o campo sai da tela, o React Hook Form guarda o que foi digitado. Voltar mostra tudo como estava.
- **Enter funciona.** Como “Continuar” envia o formulário, a tecla Enter avança. Na última etapa, ela envia.
- **O foco vai para o título.** Sem isso, quem usa leitor de tela aperta “Continuar” e não ouve nada.

O “Voltar” não valida: prender alguém em uma etapa por causa de um campo vazio não ajuda ninguém.

## Etapas que dependem da resposta

Se quem escolhe “entrega” passa pelo endereço e quem escolhe “retirada” não, a lista de etapas vira uma conta:

```ts etapas.ts
export function etapasDe(retirada: boolean) {
  return ["pedido", ...(retirada ? [] : ["endereco"]), "pagamento"];
}
```

Com muitos desvios, uma [máquina de estados](/conceitos/maquinas-de-estado-no-react) descreve melhor o caminho.

## Não perder o que já foi feito

| Risco | Defesa |
| --- | --- |
| Botão Voltar do navegador | A etapa na URL, como `?etapa=2` |
| F5 ou aba fechada | Rascunho no navegador ou no servidor |
| Erro ao enviar | Continue na última etapa, com tudo preenchido |

Nunca salve senha nem número de cartão no rascunho.

> [!sim] Vale dividir
>
> Mais de uns oito campos, assuntos diferentes ou perguntas que dependem das anteriores.

> [!nao] Três campos em três telas
>
> Cada etapa custa um clique e uma dúvida: “quanto falta?”. Para pouca coisa, uma tela só é mais rápida.

> [!atencao] Peça o difícil depois
>
> Comece pelo que a pessoa responde sem pensar. E mostre um **resumo** antes do envio final: é a hora em que quase todo erro de digitação aparece.
