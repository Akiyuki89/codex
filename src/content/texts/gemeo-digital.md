> [!definicao]
>
> Um **gêmeo digital** é uma cópia em 3D de algo que existe, **ligada aos dados** dele. A bomba esquenta na fábrica, e a bomba da tela fica vermelha. Sem os dados ao vivo, é só uma maquete. A parte difícil não é o desenho: é garantir que a tela **não minta**.

> [!analogia] A babá eletrônica
>
> Ela mostra o berço, com som e temperatura. Os pais jantam olhando de vez em quando. Se o sinal cair e a imagem ficar **congelada**, eles veem um bebê dormindo que pode estar de pé, chorando. Por isso ela apita quando perde a conexão. Não saber é diferente de estar tudo bem.

```animacao
baba-eletronica-threejs
```

## Quem fala com quem

**Do sensor à cor**

```fluxo
Sensor: mede a cada segundo
Porta da fábrica: junta e envia
Servidor: guarda e distribui
Página: recebe e confere a hora
Cena: pinta a peça certa
```

O navegador não conversa com o sensor. Ele recebe do seu servidor, em geral por WebSocket, como em [Multijogador com WebSocket](/conceitos/multijogador-com-websocket).

## O estado, sem 3D

Cada leitura traz **nome, valor e hora**. A regra que decide a situação é uma função comum:

```js situacao.js
export const limites = {
  bomba: { atencao: 60, perigo: 80 },
  tanque: { atencao: 45, perigo: 55 },
  motor: { atencao: 70, perigo: 90 },
};

export function situacao(leitura, agora, limite) {
  if (!leitura || agora - leitura.hora > 3000) return "sem sinal"; // mais de 3 segundos calado
  if (leitura.valor >= limite.perigo) return "perigo";
  if (leitura.valor >= limite.atencao) return "atenção";
  return "normal";
}
```

O caso **sem sinal** vem primeiro, de propósito. Uma leitura boa de dez minutos atrás não diz nada sobre agora.

## Sensores de mentira

Para este exemplo rodar sozinho, um arquivo faz o papel do servidor. A bomba esquenta, e o motor para de falar depois de dois segundos:

```js sensores.js
export function ouvirSensores(receber) {
  const inicio = performance.now();
  setInterval(() => {
    const hora = performance.now();
    const passou = (hora - inicio) / 1000;
    receber({ nome: "bomba", valor: 50 + passou * 8, hora });
    receber({ nome: "tanque", valor: 38 + Math.sin(passou), hora });
    if (passou < 2) receber({ nome: "motor", valor: 62, hora });
  }, 200);
}
```

Em um projeto, só este arquivo muda: dentro dele entra o `WebSocket`.

## A cena

```js cena.js
import * as THREE from "three";
import { limites, situacao } from "./situacao.js";
import { ouvirSensores } from "./sensores.js";
import { cena, camera, controles, aCadaQuadro } from "./palco.js";

const cores = { normal: "#3fa66b", "atenção": "#e8b23a", perigo: "#e5482f", "sem sinal": "#7d8290" };
const formas = {
  bomba: new THREE.CylinderGeometry(0.5, 0.5, 0.9, 32),
  tanque: new THREE.CapsuleGeometry(0.6, 1, 8, 32),
  motor: new THREE.BoxGeometry(1, 0.9, 1.2),
};

const pecas = {};
Object.entries(formas).forEach(([nome, forma], i) => {
  const malha = new THREE.Mesh(forma, new THREE.MeshStandardMaterial({ roughness: 0.5 }));
  forma.computeBoundingBox();
  malha.position.set((i - 1) * 1.9, -forma.boundingBox.min.y, 0);
  pecas[nome] = { malha, alvo: new THREE.Color(cores["sem sinal"]), antes: "sem sinal" };
  cena.add(malha);
});
const chao = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.1, 3), new THREE.MeshStandardMaterial({ color: "#3a4152" }));
chao.position.y = -0.05;
cena.add(chao);

const ultimas = {};
ouvirSensores((leitura) => { ultimas[leitura.nome] = leitura; });

const inicio = performance.now();
setInterval(() => {
  for (const [nome, peca] of Object.entries(pecas)) {
    const agora = situacao(ultimas[nome], performance.now(), limites[nome]);
    if (agora === peca.antes) continue;
    peca.antes = agora;
    peca.alvo.set(cores[agora]);
    console.log(`${Math.round((performance.now() - inicio) / 1000)}s`, nome, "->", agora);
  }
}, 250);

aCadaQuadro((segundos, delta) => {
  for (const { malha, alvo, antes } of Object.values(pecas)) {
    malha.material.color.lerp(alvo, 1 - Math.exp(-6 * delta));
    malha.material.emissive.set("#e5482f").multiplyScalar(antes === "perigo" ? 0.4 + 0.4 * Math.sin(segundos * 6) : 0);
  }
});

camera.position.set(3, 3, 5.5);
controles.target.set(0, 0.5, 0);
```

Seis segundos de fábrica:

```text console
0s bomba -> normal
0s tanque -> normal
0s motor -> normal
2s bomba -> atenção
4s bomba -> perigo
5s motor -> sem sinal
```

A bomba passou por atenção e chegou a perigo. O motor, que parou de falar, virou **sem sinal**, e não continuou verde.

Repare na divisão do tempo. A situação é conferida quatro vezes por segundo. A cor se move a cada quadro, para a troca ser macia. O dado chega no ritmo dele.

## Ligar o sensor à peça

O modelo vem do projeto, com nomes como `Bomba_P101`. Os sensores vêm da automação, com nomes como `PLC3/TEMP/07`. A ponte entre os dois é uma **tabela**, e ela costuma ser a parte mais demorada:

| Sensor | Peça no modelo | Unidade | Quem confere |
| --- | --- | --- | --- |
| `PLC3/TEMP/07` | `Bomba_P101` | °C | Manutenção |
| `PLC3/NIVEL/02` | `Tanque_T2` | % | Operação |

Guarde fora do código, em um arquivo ou no banco. Ela muda quando alguém troca um sensor.

## Além do agora

- **Voltar no tempo.** Com as leituras guardadas, uma barra de tempo mostra a fábrica às três da manhã, na hora da falha.
- **Desenhar pouco.** Uma tela que fica ligada o dia todo deve desenhar só quando algo muda, como em [Desenhar sob demanda](/conceitos/desenhar-sob-demanda).
- **Sem cor sozinha.** Perto de um em cada doze homens confunde vermelho e verde. Junte ícone ou texto.

```ramos
Preciso de um gêmeo digital?
Ver dez números -> um painel comum, com gráficos
Achar rápido onde está o problema em uma planta grande -> sim
Treinar gente nova sem parar a máquina -> sim
Impressionar visitas -> uma maquete em vídeo custa menos
```

> [!nao] Tudo verde, e a máquina estava parada
>
> A página guardou o último valor e nunca olhou a hora. Mostre a idade do dado, e trate o silêncio como **problema**, e não como normalidade.

> [!atencao] Olhar é diferente de mandar
>
> Um botão que liga a bomba de verdade põe a página dentro da segurança da fábrica. Isso pede confirmação, registro de quem fez, e a equipe de automação no projeto. Comece só mostrando.
