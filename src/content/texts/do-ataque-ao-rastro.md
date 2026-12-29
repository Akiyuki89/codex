> [!definicao]
>
> **Ir do ataque ao rastro** é perguntar, para cada técnica: “o que **precisa** acontecer para isso funcionar, e onde isso fica escrito?” A resposta é a matéria-prima da regra.

> [!analogia] As migalhas do bolo
>
> Sumiu uma fatia do **bolo**. O ladrão pode usar **luva**, trocar de **sapato**, entrar pela **janela**. São escolhas dele. Mas, para comer o bolo, ele **precisa** abrir a geladeira. E cortar uma fatia deixa **migalhas**. Procurar a marca do sapato é apostar. Pôr um **sininho na geladeira** é esperar por ele no lugar em que **tem** de passar.

```animacao
migalhas-do-bolo-cy
```

## Escolha e obrigação

Pense em “criar uma conta para poder voltar depois”, a T1136 do [ATT&CK](/conceitos/mitre-attack):

| O invasor **escolhe** | Ele **não evita** |
| --- | --- |
| O nome da conta | Uma conta passa a **existir** |
| O programa que usa | O arquivo de contas é **alterado** |
| A hora | Alguém com poder de administrador faz isso |
| De onde vem | Para usar depois, alguém **entra** com ela |

Uma regra com o nome `suporte2` pega **um** caso. Uma regra para “arquivo de contas alterado fora da automação” pega **todos**.

## Quatro perguntas em ordem

**Da técnica à regra**

```fluxo
O que ele quer com isso?
Que passos são inevitáveis?
Que registro cada passo deixa? Temos?
Quem faz a mesma coisa por um motivo bom?
```

A quarta é a que separa uma regra útil de uma irritante.

## Uma ficha preenchida

```text deteccao-012.md
TÉCNICA       T1136.001, conta local criada para persistir
OBJETIVO      Poder voltar mesmo se a primeira porta for fechada
INEVITÁVEL    /etc/passwd e /etc/shadow são reescritos
REGISTRO      auditd, etiqueta "contas". Também o log do useradd
NORMAL        Só o ansible, às terças. Instalar pacote às vezes cria conta
REGRA         Mudança em /etc/passwd, e o autor não é o ansible
NÃO PEGA      Conta criada em outro servidor; chave nova em conta antiga
SE TOCAR      Playbook "conta estranha". Gravidade média
TESTE         Criar e apagar "teste-deteccao" em homologação
```

A linha **NÃO PEGA** é honestidade. Ela aponta a **próxima** ficha: vigiar o arquivo de chaves autorizadas.

## Três distâncias

| Regra olha para… | Exemplo | Dura |
| --- | --- | --- |
| O **objeto** da vez | O nome `suporte2` | Até amanhã |
| A **ferramenta** | O programa `useradd` | Até usarem outro |
| O **efeito** | O arquivo de contas mudou | Enquanto o sistema for assim |

No artigo do [auditd](/conceitos/auditd), foi o efeito que vimos: o núcleo anotou a mudança do arquivo, qualquer que fosse o programa.

O efeito costuma trazer mais eventos normais junto. É uma troca. Use o efeito quando ele for **raro** na sua casa, e some a ferramenta quando for comum demais.

## Quando a resposta é “não temos”

É o resultado mais comum no começo, e é um bom resultado:

- [ ] O registro existe e está **desligado**? Ligue
- [ ] Existe, e não sai da máquina? Envie
- [ ] Não existe? Dá para ver o passo **seguinte**?
- [ ] Nada mostra? Então **impeça**, já que não dá para perceber

> [!nao] Escrever a regra a partir do nome da ferramenta
>
> “Detectar a ferramenta X” procura um nome de arquivo. Basta renomear. Pergunte o que a ferramenta **faz** no sistema e procure isso.

> [!atencao] Relatórios contam o que foi visto
>
> Um relatório público descreve o caso **deles**, com os registros **deles**. Antes de copiar a regra, confira se os mesmos campos existem na sua casa, e se aquilo não é a rotina de alguém.
