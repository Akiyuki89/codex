> [!definicao]
>
> A **hierarquia de recursos** é a árvore onde tudo mora no Google Cloud: a **organização** no topo, **pastas** no meio, **projetos** dentro delas e, nos projetos, os recursos de verdade.

> [!analogia] O shopping, os andares e as lojas
>
> A **organização** é o shopping. As **pastas** são os andares. Os **projetos** são as lojas, cada uma com a sua chave. E os **recursos** são o que está dentro da loja.
>
> Regra colada na porta do shopping vale para todas as lojas. Regra colada no segundo andar só vale para ele.

```animacao
regra-desce-o-predio
```

## A árvore da Loja

```arvore
loja.example/ # organização
├── plataforma/ # pasta: o que todos usam
│   ├── loja-rede # projeto da rede compartilhada
│   ├── loja-logs # projeto dos registros
│   └── loja-seguranca # projeto das chaves e dos alertas
├── producao/ # pasta com as regras mais rígidas
│   ├── loja-prod
│   └── loja-dados-prod
├── desenvolvimento/ # pasta com regras mais soltas
│   └── loja-dev
└── laboratorio/ # pasta para testar e apagar
    └── lab-ana
```

## O que cada nível faz

| Nível | Para que serve | Cuidado |
| --- | --- | --- |
| **Organização** | Dona de tudo. Se alguém sai da empresa, os projetos ficam | Quase ninguém deve ter papel aqui |
| **Pasta** | Agrupar projetos que seguem as **mesmas regras** | Até 10 níveis, mas dois ou três bastam |
| **Projeto** | A unidade de trabalho: API, cota, permissão e custo | Um por aplicação **e** por ambiente |
| **Recurso** | A VM, o bucket, o banco | Mora em um projeto só |

## A herança só soma

Se Ana recebe leitura na pasta `producao`, ela lê **todos** os projetos dali. Não dá para "descontar" essa permissão em um projeto específico removendo o nome dela lá embaixo, porque a permissão está em cima.

> [!atencao] O que é dado no alto não se tira embaixo
>
> Para barrar, existe a política de negação, vista em [deny e conditions](/conceitos/deny-e-conditions-no-gcp). Mas o melhor é dar no lugar certo: **o mais baixo que resolve**.

## Criar

```hcl arvore.tf
data "google_organization" "loja" {
  domain = "loja.example"
}

resource "google_folder" "raiz" {
  for_each     = toset(["Plataforma", "Producao", "Desenvolvimento", "Laboratorio"])
  display_name = each.key
  parent       = data.google_organization.loja.name
}
```

## E a conta de faturamento?

Ela **não** faz parte da árvore. É um cartão ao lado do shopping: cada projeto se liga a uma conta de faturamento, e uma conta paga vários projetos. Desligar o projeto da conta **para** os serviços pagos dele.

> [!dominio]
>
> Quem administra o Google Workspace, o *super admin*, também consegue tomar posse da organização no Google Cloud. É a conta mais poderosa da empresa. Use-a só para emergências, com chave física, e trabalhe no dia a dia com outra.

> [!nao] Copiar o organograma
>
> O time de Pagamentos muda de diretoria, e a árvore inteira precisa mudar junto. Monte pastas por **regra**: produção é rígida, laboratório é solto. Isso não muda na próxima reorganização.
