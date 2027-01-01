> [!definicao]
>
> Todo projeto tem uma **chave** (`sonar.projectKey`) e um **nome** (`sonar.projectName`). A chave é a identidade: o scanner a usa para saber **onde guardar** o resultado. O nome é um rótulo para gente ler.

> [!analogia] A placa e o apelido
>
> O carro tem uma **placa** e um apelido, "Fuscão". O apelido muda, e ninguém se perde. Se você trocar a **placa**, para o sistema é **outro carro**: sem multas, sem revisões, sem história. E o antigo continua lá, no cadastro, parado para sempre.

```animacao
placa-e-apelido-sonar
```

## O que a chave aceita

Letras, números, `-`, `_`, `.` e `:`, com pelo menos um caractere que não seja número. Sem espaços e sem acentos, com até 400 caracteres.

## Um padrão que funciona

```text
<área>-<sistema>-<parte>

vendas-caixa-api
vendas-caixa-site
estoque-inventario-rotina
```

Em ordem alfabética, tudo da mesma área fica **junto**. E o [modelo de permissão](/conceitos/modelos-de-permissao-no-sonarqube) pode usar o começo da chave para dar acesso ao time certo, sozinho.

| Evite | Por quê |
| --- | --- |
| `projeto1`, `teste`, `novo` | Ninguém sabe o que é em um mês |
| `vendas-caixa-api-v2` | Versão muda; a chave não |
| `joao-api` | As pessoas trocam de time |
| `vendas-caixa-java` | A linguagem também muda |

## O erro que cria dois projetos

Alguém "arrumou" a chave no arquivo:

```js src/caixa.js
export const igual = (a) => a === a
```

```text antes e depois de trocar a chave no arquivo
caixa: analisado
caixa-novo: analisado
```

Agora existem **dois**: o antigo, com toda a história, parado; e o novo, começando do zero.

## O jeito certo de trocar

Peça ao **servidor** para mudar a chave, e só depois mude o arquivo:

```bash
curl -s -u "$SONAR_TOKEN:" -X POST "$SONAR/api/projects/update_key" \
  -d from=oficina -d to=vendas-oficina-api
```

Na tela: **Project Settings**, **Update Key**. A história vai junto.

```ramos
Chave errada. O que fazer?
Ainda não há história que importe -> Apague e crie de novo
Há história -> update_key no servidor, e depois o arquivo
Já criou o duplicado sem querer -> Apague o novo, renomeie o antigo
```

> [!nao] Escreva a regra em um lugar só
>
> Três linhas no guia do time bastam. Se um script cria os projetos, ponha a conferência nele: nome fora do padrão, não cria.

> [!atencao] Placa não se troca por capricho
>
> Apelido muda à vontade. Placa nova é carro novo para o sistema. Se precisar mesmo, faça no cartório, que é o servidor.
