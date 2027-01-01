> [!definicao]
>
> **Atualizar** troca o programa e, quase sempre, também muda a estrutura do **banco**. Essa mudança não tem volta automática. Por isso o plano vem antes: caminho, notas, ensaio, horário e jeito de voltar.

> [!analogia] A mudança de casa
>
> Ninguém bota tudo no caminhão sem medir a **porta** da casa nova. Você mede, avisa o prédio, separa o que vai à mão e fica com a **chave antiga** por uns dias. Quem descobre às oito da noite que o sofá não passa na porta dorme no chão.

```animacao
mudanca-de-casa-sonar
```

## O caminho

Na Community Build:

| De | Para | Como |
| --- | --- | --- |
| `26.3` | `26.12` | Direto: mesmo ano |
| `25.4` | `26.12` | Passe antes pela última de 2025, a `25.12` |
| `9.9` ou `10.x` | `26.12` | Passe pelas paradas que a documentação indicar |

Cada parada é uma atualização inteira: sobe, migra o banco, confere e só então segue.

## Leia as notas procurando três coisas

**Notas de versão em dez minutos**

```fluxo
O que foi REMOVIDO: linguagem, chamada da API, recurso
O que mudou nos REQUISITOS: Java, PostgreSQL, memória
O que muda as NOTAS: regras novas, recalculadas ou aposentadas
```

Exemplos reais do segundo semestre de 2026: Ruby, Rust e Scala saíram da gratuita; os *security hotspots* começaram a virar issues; plugins próprios de Java precisam ser compilados de novo. Qualquer um desses pega um time desprevenido.

## Ensaie

Suba uma cópia com o **backup de hoje** e a versão nova, em outra porta:

```yaml ensaio.yaml
services:
  banco:
    image: postgres:17
    environment: { POSTGRES_USER: sonar, POSTGRES_PASSWORD: ensaio, POSTGRES_DB: sonar }
  sonarqube:
    image: sonarqube:26.12.0.136340-community
    depends_on: [banco]
    ports: ["127.0.0.1:9100:9000"]
    environment:
      SONAR_JDBC_URL: jdbc:postgresql://banco:5432/sonar
      SONAR_JDBC_USERNAME: sonar
      SONAR_JDBC_PASSWORD: ensaio
```

Anote **quanto demorou** a migração do banco. No dia, será parecido, e você já sabe o que avisar.

## Avise

```text um aviso que cabe em uma mensagem
SonarQube fora do ar na quinta, das 12h às 13h.
Análises nesse horário vão falhar: rode de novo depois.
Na sexta, alguns projetos podem mostrar problemas novos. As regras mudaram,
não o código. Dúvidas, fale com a plataforma.
```

```ramos
Estou pronto?
Tenho backup de hoje, já testado -> Siga
Não sei quais plugins há no servidor -> Pare e liste
Nunca restaurei um backup -> Pare e ensaie a volta primeiro
É sexta-feira, cinco da tarde -> Segunda-feira
```

> [!nao] Um servidor, um assunto
>
> Não aproveite a janela para trocar também a máquina, o PostgreSQL e o endereço. Se algo quebrar, você não saberá qual das quatro mudanças foi.

> [!atencao] Meça a porta
>
> Caminho, notas, ensaio, aviso e a chave antiga no bolso. Aí o caminhão pode vir.
