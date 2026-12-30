> [!definicao]
>
> Para consultar um banco, o Grafana precisa da **senha dele**. Um **segredo de data source** é essa senha, ou token, guardada na configuração da fonte. Com dez fontes, o Grafana vira um **molho de chaves**.

> [!analogia] O porteiro com o molho de chaves
>
> O morador pede: “abre a sala de festas?” O porteiro vai lá, abre e **não entrega a chave**. É como o Grafana trabalha. O navegador pede o gráfico, o servidor usa a senha, e só os dados voltam. O cuidado, então, é com o **quarto onde o molho fica pendurado**.

```animacao
chaves-na-portaria
```

## Onde escrever

```yaml provisioning/datasources/vendas.yaml
apiVersion: 1
datasources:
  - name: Vendas
    uid: vendas
    type: postgres
    url: banco:5432
    user: grafana_leitura
    jsonData:
      database: pizzaria
      sslmode: require
    secureJsonData:
      password: $__file{/run/secrets/senha_vendas}
```

- **`jsonData`**: configuração comum. Quem edita a fonte **lê**.
- **`secureJsonData`**: segredos. Entram e não saem.
- **`$__file{...}`** lê de um arquivo, que chega como *secret* do Docker ou do Kubernetes. `$NOME` lê de uma variável de ambiente.

Assim o arquivo YAML pode ir para o Git: ele diz **onde** está a senha, e não qual é.

## O que a API devolve

Pedindo a fonte de volta, como **administrador**:

```json saída
{
  "name": "Vendas",
  "user": "grafana_leitura",
  "jsonData": {
    "database": "pizzaria",
    "sslmode": "require"
  },
  "secureJsonFields": {
    "password": true
  }
}
```

O campo diz só que **existe** uma senha. Nem o administrador a lê pela tela ou pela API. Para trocar, escreve-se uma nova por cima.

## E no disco?

O Grafana guarda tudo em um banco próprio. Olhei direto nele:

```text saída
{"password":"I1kyYzRjMnBpZWpnd1luVnZNR1UjKllXVnpMV05tWWcqcXVxSWVDS0jVDs+rQlZyR4HJPtQd3S0…
```

Está cifrado. A chave que abre é a `secret_key`, da configuração:

```ini
[security]
secret_key = um-valor-longo-e-aleatorio-so-seu
```

O valor **de fábrica** é o mesmo em toda instalação do mundo, e está publicado no código. Quem tem uma cópia do seu banco e a chave de fábrica lê todas as senhas.

- [ ] Gere uma: `openssl rand -base64 32`
- [ ] Defina **antes** do primeiro uso. Trocar depois exige recifrar o que já existe
- [ ] Guarde em um cofre, **separada** do backup do banco

## Quem pode usar a senha

Não ver a senha é diferente de não poder **usá-la**. Quem abre o Explore consulta o banco **com o poder dela**. Por isso, o que mais protege está no banco:

```sql
CREATE ROLE grafana_leitura LOGIN PASSWORD '...';
GRANT SELECT ON vendas_por_hora TO grafana_leitura;
```

Só leitura, e só das tabelas que os painéis usam. Se a tabela de clientes não está na lista, ninguém a alcança pelo Grafana.

E limite quem **edita** fontes: só administradores. Quem muda o endereço de uma fonte pode fazer o Grafana apresentar a credencial em outro lugar.

## Data sources com chave que vence

Melhor do que guardar bem é **não guardar**. Na AWS, o Grafana pode usar o papel (*role*) da própria máquina. No Google Cloud e na Azure, há o equivalente. Não há senha, e portanto não há vazamento.

## Se uma senha vazou

1. **Troque no banco** primeiro. É o que resolve.
2. Atualize o arquivo do segredo e reinicie, para o Grafana ler de novo.
3. Procure nos logs do banco o que aquele usuário fez.

> [!nao] Senha na URL
>
> Alguns guardam `https://usuario:senha@servidor`. A URL é campo comum: aparece na tela, nos logs e no Git. Use os campos de autenticação da fonte.

> [!atencao] Um usuário por ferramenta
>
> Se `grafana_leitura` só existe para o Grafana, trocar a senha dele não derruba mais nada, e o log do banco mostra quem perguntou.
