> [!definicao]
>
> Em um projeto 3D, é fácil a regra se misturar com o desenho: a vaga está ocupada porque há uma malha em cima dela. **Separar** é o contrário: um arquivo sabe que a vaga 3 está ocupada, em números e nomes, e **a cena obedece**. A pergunta que decide é "isto continuaria valendo sem tela nenhuma?".

> [!analogia] O roteiro e o traço do gibi
>
> O roteirista escreve: "ela abre a porta e encontra a sala vazia". O desenhista escolhe o ângulo, a luz e a careta. Se o traço mudar, a história é a mesma. Se o desenhista resolvesse, no papel, que a sala tem alguém, a **história** estaria errada, por mais lindo que ficasse o quadro.

```animacao
roteiro-e-traco-threejs
```

## A regra

Um estacionamento de quatro vagas. Repare que não há uma linha de 3D:

```js regra/patio.js
export function criarPatio(quantidade) {
  const vagas = Array(quantidade).fill(null);
  const ouvintes = new Set();
  const contar = (fato) => { for (const ouvir of ouvintes) ouvir(fato); return fato; };

  return {
    ouvir(funcao) { ouvintes.add(funcao); return () => ouvintes.delete(funcao); },
    livres: () => vagas.filter((placa) => placa === null).length,

    entrar(placa) {
      if (vagas.includes(placa)) return contar({ tipo: "recusado", placa, motivo: "já está dentro" });
      const vaga = vagas.indexOf(null);
      if (vaga === -1) return contar({ tipo: "recusado", placa, motivo: "lotado" });
      vagas[vaga] = placa;
      return contar({ tipo: "entrou", placa, vaga });
    },

    sair(placa) {
      const vaga = vagas.indexOf(placa);
      if (vaga === -1) return contar({ tipo: "recusado", placa, motivo: "não está aqui" });
      vagas[vaga] = null;
      return contar({ tipo: "saiu", placa, vaga });
    },
  };
}
```

Toda ação termina em um **fato**: entrou, saiu, foi recusado. É só isso que o resto do programa precisa ouvir.

Para testar, basta o Node:

```js provar.mjs
import { criarPatio } from "./regra/patio.js";

const patio = criarPatio(2);
patio.ouvir(({ tipo, placa, vaga, motivo }) => console.log(placa, tipo, motivo ?? `vaga ${vaga}`));

patio.entrar("AZUL1");
patio.entrar("VERDE2");
patio.entrar("ROSA3");
patio.sair("AZUL1");
patio.entrar("ROSA3");
console.log("livres:", patio.livres());
```

```bash
node provar.mjs
```

```text saída
AZUL1 entrou vaga 0
VERDE2 entrou vaga 1
ROSA3 recusado lotado
AZUL1 saiu vaga 0
ROSA3 entrou vaga 0
livres: 0
```

## A cena que obedece

```js cena.js
import * as THREE from "three";
import { criarPatio } from "./regra/patio.js";
import { cena, camera, aCadaQuadro } from "./palco.js";

const patio = criarPatio(4);
const lugarDaVaga = (vaga) => (vaga - 1.5) * 1.3;

for (let vaga = 0; vaga < 4; vaga++) {
  const piso = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.05, 2.1), new THREE.MeshStandardMaterial({ color: "#4a5268" }));
  piso.position.x = lugarDaVaga(vaga);
  cena.add(piso);
}

const carros = new Map(); // da placa para a malha
patio.ouvir(({ tipo, placa, vaga }) => {
  if (tipo === "entrou") {
    const cor = new THREE.Color().setHSL((placa.charCodeAt(0) * 0.13) % 1, 0.65, 0.55);
    const carro = new THREE.Group();
    const baixo = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.35, 1.7), new THREE.MeshStandardMaterial({ color: cor }));
    const alto = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.3, 0.85), new THREE.MeshStandardMaterial({ color: "#20242f" }));
    baixo.position.y = 0.3;
    alto.position.y = 0.6;
    carro.add(baixo, alto);
    carro.position.set(lugarDaVaga(vaga), 0, 7);
    carro.userData.destino = 0;
    cena.add(carro);
    carros.set(placa, carro);
  }
  if (tipo === "saiu") {
    carros.get(placa).userData.destino = 9;
    carros.delete(placa);
  }
});

aCadaQuadro((_, delta) => {
  for (const objeto of [...cena.children]) {
    if (objeto.userData.destino === undefined) continue;
    objeto.position.z = THREE.MathUtils.damp(objeto.position.z, objeto.userData.destino, 3, delta);
    if (objeto.position.z > 8.8) cena.remove(objeto); // foi embora de verdade
  }
});

camera.position.set(3.5, 4.5, 6);
for (const placa of ["AZUL1", "VERDE2", "ROSA3"]) patio.entrar(placa);
setTimeout(() => patio.sair("VERDE2"), 1200);
setTimeout(() => patio.entrar("CINZA4"), 1400);
```

Quando `sair("VERDE2")` acontece, a vaga fica livre **na hora**, na regra. O carro ainda leva um segundo para sumir da tela. Por isso o `CINZA4` já pode ocupar a vaga 1 enquanto o outro vai embora. Se a regra morasse na malha, ela teria de esperar a animação terminar.

## Quem sabe o quê

| Pergunta | Quem responde |
| --- | --- |
| A vaga 2 está livre? | A regra |
| Quanto custa a hora? | A regra |
| De que cor é o carro? | A cena |
| Quanto dura a entrada? | A cena |
| O carro clicado, qual é? | A cena acha a malha, e entrega a **placa** |
| Pode sair sem pagar? | A regra |

O clique é o caso em que muita gente tropeça. O `Raycaster` encontra uma malha. A cena traduz para a placa, guardada no `userData`, e chama `patio.sair(placa)`. Ela não apaga a malha: espera o fato voltar.

**O caminho de um clique**

```fluxo
Raycaster: achou uma malha
Cena: lê a placa no userData
Regra: decide e conta o fato
Cena: ouve e anima
```

## O que se ganha

- **Trocar o desenho.** A mesma regra serve à cena em 3D, a uma tabela para leitor de tela e ao servidor.
- **Achar defeito.** Se o teste da regra passa, o erro está no desenho.
- **Salvar e abrir.** O estado é uma lista pequena, que vira JSON em uma linha.

```ramos
Isto é regra ou cena?
Muda se eu trocar o Three.js por outra coisa? Não -> regra
É uma cor, um tempo, um ângulo -> cena
Alguém pode reclamar que está injusto -> regra
O servidor precisa conferir -> regra
```

Nem tudo separa bem. Em um jogo de física, a posição **é** a regra, e o motor de física faz o papel do meio.

> [!nao] A regra começou a pedir a posição da malha
>
> Alguém escreveu `if (carro.position.z < 1)` para saber se o carro chegou. Inverta: a regra já sabe que ele entrou. Se o momento da chegada importa, a cena avisa, com um `patio.estacionou(placa)`.

> [!atencao] Faça o teste do import
>
> Procure a palavra `three` na pasta da regra. Se aparecer uma vez, algo vazou. Essa busca pode rodar sozinha antes de cada entrega.
