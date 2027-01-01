> [!definicao]
>
> Cada projeto é **público** ou **privado**. Público quer dizer que toda pessoa com acesso ao servidor vê os resultados **e o código-fonte**. Privado, só quem recebeu permissão.

> [!analogia] O quadro na parede e a gaveta
>
> A radiografia presa no **quadro do corredor** serve bem quando é de estudo. A do paciente vai para a **gaveta com nome**. O problema nunca é a gaveta. É o costume da casa ser "prenda no quadro", e alguém só lembrar da gaveta **depois**.

```animacao
quadro-e-gaveta-sonar
```

## Descubra o que está exposto

```bash
curl -s -u "$SONAR_TOKEN:" "$SONAR/api/projects/search?ps=500" |
  jq -r '.components[] | .visibility' | sort | uniq -c
```

```text saída
      5 private
     73 public
```

## Feche um projeto

```bash
curl -s -u "$SONAR_TOKEN:" -X POST "$SONAR/api/projects/update_visibility" \
  -d project=oficina -d visibility=private
```

```text antes e depois
public
private
```

## Mude o costume da casa

```bash
curl -s -u "$SONAR_TOKEN:" -X POST "$SONAR/api/projects/update_default_visibility" \
  -d projectVisibility=private
```

Na tela: **Administration**, **Projects**, **Management**, no canto superior. Vale para os **próximos**. Os que já existem continuam como estão: use a lista acima para tratar um por um.

## Público nem sempre é a internet

| Situação | Quem vê um projeto público |
| --- | --- |
| Login obrigatório, de fábrica | Todos os que têm conta |
| Login obrigatório **desligado** | Qualquer um que alcance o endereço |

A combinação perigosa é a segunda, em um servidor visível de fora.

```ramos
Público ou privado?
Código aberto -> Público
Biblioteca interna que todos usam -> Público, com login obrigatório: ajuda os outros times
Sistema com regra de negócio ou dados sensíveis -> Privado
Não sei -> Privado. Abrir depois é fácil; fechar depois não desfaz o que foi visto
```

> [!sim] Privado, e todos ainda entram
>
> De fábrica, o modelo padrão dá acesso ao grupo `sonar-users`, e todo mundo está nele. Depois de fechar, tire esse grupo em **Project Settings**, **Permissions**.

> [!sim] Fechou, e o CI parou
>
> Ao virar privado, o projeto perde as permissões que eram de todos, inclusive a de analisar. Confira se o token do CI é **daquele** projeto, ou se o usuário dele recebeu *Execute Analysis*.

> [!atencao] O costume é a gaveta
>
> Comece fechado, e abra o que for de estudo. O quadro do corredor é para o que você escolheu mostrar.
