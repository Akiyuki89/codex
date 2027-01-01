> [!definicao]
>
> Um **badge** é uma imagem pequena, gerada na hora pelo SonarQube, com o resultado do projeto. Você cola o endereço dela no `README`, e quem abre o repositório vê o estado **atual**.

> [!analogia] O adesivo da vistoria
>
> O adesivo no vidro diz "vistoriado em março". Ninguém precisa abrir o porta-luvas. A diferença é que este adesivo **muda sozinho**: se o carro reprovar hoje, ele amanhece vermelho. E só serve se ficar no **para-brisa**. Dentro do porta-malas, não avisa ninguém.

```animacao
adesivo-do-vidro-sonar
```

## Pegue o seu

Na tela: **Project Information**, **Badges**. Ou monte o endereço:

```bash
TOKEN_DO_SELO=$(curl -s -u "$SONAR_TOKEN:" \
  "$SONAR/api/project_badges/token?project=oficina" | jq -r .token)
curl -s "$SONAR/api/project_badges/measure?project=oficina&metric=alert_status&token=$TOKEN_DO_SELO"
```

```text o que há dentro da imagem
Content-Type: image/svg+xml
passed
quality gate
```

A imagem é um **SVG**, um desenho escrito em texto.

## No README

```text README.md
[![Quality Gate](https://sonar.exemplo.com/api/project_badges/measure?project=oficina&metric=alert_status&token=sqb_xxx)](https://sonar.exemplo.com/dashboard?id=oficina)
```

A figura leva à página do projeto.

| `metric` | Mostra |
| --- | --- |
| `alert_status` | Passou ou não |
| `coverage` | Cobertura |
| `reliability_rating` | Nota de confiabilidade |
| `security_rating` | Nota de segurança |
| `duplicated_lines_density` | Duplicação |

## O token do selo não é o seu token

Ele começa com `sqb_` e **só** serve para desenhar selos daquele projeto. Por isso pode ficar no README. Nunca ponha ali um token de análise ou de usuário.

```ramos
A imagem não aparece
Aparece para você e não para os outros -> O servidor só é visível na rede da empresa
No GitHub não aparece para ninguém -> O GitHub busca a imagem pela internet, e não alcança o seu servidor
"Project has not been found" -> Chave errada, ou falta o token do selo
Mostra um estado antigo -> O site guardou a imagem por alguns minutos: espere
```

> [!nao] Um ou dois bastam
>
> Oito selos enfileirados viram papel de parede. Fique com o do quality gate, e talvez a cobertura. Selo demais ninguém lê.

> [!atencao] No para-brisa
>
> O adesivo muda sozinho e fica à vista. Um só já conta o que importa.
