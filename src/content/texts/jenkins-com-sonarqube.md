> [!definicao]
>
> No **Jenkins**, um plugin do SonarQube acrescenta dois passos ao `Jenkinsfile`: um prepara a ligação com o servidor, e o outro **espera** o portão. A resposta chega por um **webhook**: é o SonarQube quem liga para o Jenkins.

> [!analogia] A senha do restaurante
>
> Você deixa o **número do celular** e vai dar uma volta: quando a mesa ficar pronta, eles ligam. Funciona muito bem, desde que alguém tenha anotado o número. Sem ele, você fica na calçada **esperando uma ligação que ninguém vai fazer**.

```animacao
mesa-do-restaurante-sonar
```

## O Jenkinsfile

```text Jenkinsfile
pipeline {
  agent any
  stages {
    stage('Testes') {
      steps { sh 'npm ci && npm test' }
    }
    stage('SonarQube') {
      steps {
        withSonarQubeEnv('sonar') {
          sh 'npx @sonar/scan'
        }
      }
    }
    stage('Quality gate') {
      steps {
        timeout(time: 10, unit: 'MINUTES') {
          waitForQualityGate abortPipeline: true
        }
      }
    }
  }
}
```

`'sonar'` é o nome que você deu ao servidor na configuração do Jenkins.

## Os quatro preparos

**Uma vez só, nos dois lados**

```fluxo
No Jenkins: instale o plugin do SonarQube Scanner
No Jenkins: cadastre o servidor, com o nome "sonar" e o token nas credenciais
No SonarQube: crie um webhook para https://jenkins.exemplo.com/sonarqube-webhook/
Nos dois: use o mesmo segredo no webhook
```

A barra no fim de `/sonarqube-webhook/` faz parte do endereço. Sem ela, muita gente passa a tarde procurando o erro.

## Por que duas etapas separadas

O scanner termina em um minuto. O servidor ainda vai processar. Com a espera em uma etapa própria, o Jenkins pode **soltar a máquina** enquanto aguarda a ligação.

| Passo | Faz | Ocupa a máquina? |
| --- | --- | --- |
| `withSonarQubeEnv` | Analisa e envia | Sim |
| `waitForQualityGate` | Espera o webhook | Não precisa |

## Sem webhook, há outro jeito

`-Dsonar.qualitygate.wait=true` também funciona no Jenkins: o scanner **pergunta** de tempos em tempos, em vez de esperar a ligação. É mais simples de montar, e segura a máquina até o fim.

```ramos
A etapa fica parada para sempre
O webhook não existe -> Crie no SonarQube
Existe, e a última entrega falhou -> Veja o motivo na tela do webhook
O Jenkins está em rede privada -> O SonarQube bloqueia esses endereços: libere o do Jenkins
waitForQualityGate roda sem withSonarQubeEnv antes -> Ele não sabe qual análise esperar
```

O `Jenkinsfile` segue a documentação da Sonar, e não foi executado em um Jenkins aqui. O webhook, sim: veja [o artigo sobre ele](/conceitos/webhooks-do-sonarqube).

> [!sim] Sem timeout
>
> Uma ligação perdida deixa o trabalho aberto por **dias**. Dez minutos é bastante.

> [!atencao] Deixe o número
>
> O Jenkins analisa, sai da fila e espera ser chamado. Sem webhook, ninguém chama.
