> [!definicao]
>
> O MongoDB vem em três formas: **Community** (grátis, você instala), **Enterprise** (paga, com recursos extras) e **Atlas** (o banco pronto na nuvem, cuidado pela empresa que faz o MongoDB).

> [!analogia] Comer em casa, no restaurante ou por entrega
>
> Community é cozinhar em casa: grátis, mas você lava a louça. Enterprise é cozinhar em casa com um chef de plantão. Atlas é pedir pronto: você paga e **só come**.

```animacao
comer-em-casa-ou-pedir-mongodb
```

## Qual é qual

| Forma | Custa? | Quem cuida do servidor | Para quem |
| --- | --- | --- | --- |
| Community | Não | Você | Estudo, projetos e muita produção |
| Enterprise | Sim, contrato | Você, com suporte | Empresas com exigências extras |
| Atlas | Tem plano grátis e planos pagos | A MongoDB | Quem não quer cuidar de servidor |

A Enterprise acrescenta, por exemplo, [auditoria](/conceitos/auditoria-do-mongodb), [criptografia em repouso](/conceitos/criptografia-em-repouso-no-mongodb) feita pelo próprio banco e login por LDAP.

## A licença, em português

A Community usa a licença **SSPL**. O que ela permite no dia a dia:

- Usar em sistemas pessoais e comerciais.
- Vender o seu sistema, que usa o MongoDB por baixo.
- Ler e mudar o código do MongoDB.

O limite é outro: se você **oferecer o próprio MongoDB como serviço** para terceiros, precisa abrir o código de toda a plataforma que faz isso. Uma loja, um aplicativo ou um sistema de gestão não estão nesse caso. Por causa dessa regra, a SSPL não é reconhecida como licença de código aberto pela Open Source Initiative.

## Como ler o número da versão

```text exemplo
8.3.18
│ │ └── correção: conserta defeitos, pode atualizar sem medo
│ └──── menor: recursos novos
└────── principal: mudanças grandes, leia as notas
```

Em dezembro de 2026, a versão principal mais nova é a **9.0**, de setembro. Os exemplos desta trilha rodaram na 8.3. Quando algo depende da versão, o texto avisa.

Pergunte ao seu servidor:

```js mongosh
db.version()
```

O resultado:

```text resposta
8.3.18
```

> [!nao] Ficar anos na mesma versão
>
> Cada versão principal deixa de receber correções depois de alguns anos. E não dá para pular: da 6 para a 8, você passa pela 7. Quem adia acumula degraus. Veja [como atualizar sem parar](/conceitos/atualizar-versao-do-mongodb).

> [!atencao] Compatível não é igual
>
> Alguns provedores vendem bancos "compatíveis com MongoDB". Eles entendem boa parte dos comandos, mas são outros programas, e recursos novos podem faltar. Antes de contratar, teste **as suas** consultas.
