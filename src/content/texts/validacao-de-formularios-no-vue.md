> [!definicao]
>
> **Validar** é conferir se os dados fazem sentido **antes de enviar** e explicar o problema perto do campo. No Vue, os erros são um [computed](/conceitos/computed-no-vue): saem dos próprios campos.

> [!analogia] O professor que corrige do jeito certo
>
> Um professor ruim interrompe na **primeira letra** da redação: “está curta!”. Outro só devolve no fim do ano. O bom espera você **terminar a frase** e aponta a linha com o que consertar. Validar bem é escolher esse momento.

```animacao
professor-que-espera-vuejs
```

## O navegador já faz uma parte

`required`, `type="email"`, `min` e `maxlength` funcionam sem JavaScript. Veja [validação em HTML](/conceitos/validacao-de-formularios-em-html). Passe para o Vue quando quiser mensagens próprias ou regras que envolvam dois campos.

## Regras com computed

```vue CadastroDeCliente.vue
<script setup lang="ts">
import { computed, reactive, ref } from 'vue'

const emit = defineEmits<{ salvar: [dados: { email: string; senha: string }] }>()

const campos = reactive({ email: '', senha: '' })
const tocados = reactive({ email: false, senha: false })

const erros = computed(() => ({
  email: campos.email.includes('@') ? '' : 'Escreva um e-mail com @.',
  senha: campos.senha.length >= 8 ? '' : 'Use pelo menos 8 caracteres.',
}))
const valido = computed(() => Object.values(erros.value).every((erro) => erro === ''))

function enviar() {
  tocados.email = true
  tocados.senha = true
  if (valido.value) emit('salvar', { ...campos })
}
</script>

<template>
  <form novalidate @submit.prevent="enviar">
    <label for="email">E-mail</label>
    <input
      id="email"
      v-model.trim="campos.email"
      type="email"
      :aria-invalid="tocados.email && erros.email !== ''"
      aria-describedby="erro-email"
      @blur="tocados.email = true"
    />
    <p id="erro-email">{{ tocados.email ? erros.email : '' }}</p>

    <label for="senha">Senha</label>
    <input
      id="senha"
      v-model="campos.senha"
      type="password"
      :aria-invalid="tocados.senha && erros.senha !== ''"
      aria-describedby="erro-senha"
      @blur="tocados.senha = true"
    />
    <p id="erro-senha">{{ tocados.senha ? erros.senha : '' }}</p>

    <button>Criar conta</button>
  </form>
</template>
```

Três ideias sustentam esse código:

1. **`erros` é calculado.** Ninguém precisa lembrar de limpar a mensagem: corrigiu o campo, ela some.
2. **`tocados` escolhe a hora.** O erro existe desde o início, mas só aparece depois que a pessoa **saiu** do campo ou tentou enviar.
3. **O envio confere tudo.** Ao enviar, todos os campos contam como tocados.

O `novalidate` desliga os balões do navegador, para não haver duas mensagens.

## Quando mostrar

| Momento | Efeito |
| --- | --- |
| Na primeira letra | Irrita: a pessoa ainda nem terminou |
| Ao **sair** do campo | Bom equilíbrio |
| Enquanto corrige um erro já visto | Ótimo: o aviso some na hora certa |
| Só no fim, no topo da página | A pessoa precisa caçar o campo |

## Regras que crescem: Zod

Com muitos campos, descreva o formato esperado num **esquema**. O [Zod](/conceitos/validacao-de-formularios-com-zod) devolve os erros por campo:

```ts esquema.ts
import * as z from 'zod'

const esquema = z.object({
  email: z.email('E-mail inválido'),
  senha: z.string().min(8, 'Use pelo menos 8 caracteres'),
})

const resultado = esquema.safeParse({ email: 'ana', senha: '123' })

if (!resultado.success) {
  console.log(z.flattenError(resultado.error).fieldErrors)
}
```

```text Zod
{
  email: [ 'E-mail inválido' ],
  senha: [ 'Use pelo menos 8 caracteres' ]
}
```

O mesmo esquema pode ser usado no servidor, se ele também for em TypeScript. Para formulários longos existem bibliotecas prontas, como o **VeeValidate**, que cuidam de `tocados`, envio e listas de campos.

> [!nao] Confiar só na tela
>
> Qualquer pessoa consegue mandar dados direto ao servidor, sem passar pela sua página. A validação aqui é **gentileza**. A do servidor é **segurança**.

> [!atencao] Não desligue o botão por campo inválido
>
> Um botão apagado não diz **o que falta**. Deixe clicar e mostre os erros. Desligue apenas enquanto está enviando.
