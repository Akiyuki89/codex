> [!definicao]
>
> Um **arquivo de modelo** guarda uma malha (pontos e triângulos), os materiais, as texturas e, às vezes, esqueleto e animação. **glTF** é o formato aberto feito para entrega, mantido pelo grupo Khronos. **FBX** é o formato da Autodesk, comum na troca entre programas de arte.

> [!analogia] O móvel com manual
>
> O guarda-roupa chega em uma caixa. Dentro há um **manual**, que diz "use 4 parafusos do saco B para prender a porta", os **sacos de peças**, sem nenhuma explicação, e os **adesivos**. Só o manual sabe o que cada saco contém. No glTF, o manual é o `.gltf`, os sacos são o `.bin` e os adesivos são as texturas.

```animacao
movel-com-manual-cpp
```

## Abrindo um glTF

Este é um modelo inteiro: uma pirâmide verde, a bateria do nosso jogo. O manual é JSON comum:

```json saída
{
  "asset": { "version": "2.0" },
  "scene": 0,
  "scenes": [{ "nodes": [0] }],
  "nodes": [{ "name": "bateria", "mesh": 0, "translation": [3, 0, 2] }],
  "meshes": [{ "primitives": [{ "attributes": { "POSITION": 0 }, "indices": 1, "material": 0 }] }],
  "materials": [{ "name": "verde", "pbrMetallicRoughness": {
    "baseColorFactor": [0.1, 0.8, 0.2, 1], "metallicFactor": 0, "roughnessFactor": 0.6 } }],
  "accessors": [
    { "bufferView": 0, "componentType": 5126, "count": 5, "type": "VEC3",
      "min": [-0.5, 0, -0.5], "max": [0.5, 1, 0.5] },
    { "bufferView": 1, "componentType": 5123, "count": 18, "type": "SCALAR" }
  ],
  "bufferViews": [
    { "buffer": 0, "byteOffset": 0, "byteLength": 60 },
    { "buffer": 0, "byteOffset": 60, "byteLength": 36 }
  ],
  "buffers": [{ "uri": "bateria.bin", "byteLength": 96 }]
}
```

Leia de baixo para cima, seguindo os números:

| Parte | Diz | Aqui |
| --- | --- | --- |
| `buffers` | Qual arquivo tem os bytes | `bateria.bin`, 96 bytes |
| `bufferViews` | Que fatia do arquivo | Os primeiros 60, depois 36 |
| `accessors` | Como entender a fatia | 5 trios de `float` (5126) e 18 inteiros curtos (5123) |
| `meshes` | Quais fatias formam a malha | Posições e índices |
| `materials` | A aparência | Verde, sem metal |
| `nodes` | Onde a malha fica na cena | Em (3, 0, 2) |

São 5 pontos de 12 bytes e 18 [índices](/conceitos/triangulos-vertices-e-indices) de 2 bytes. Como os números já estão no formato que a placa de vídeo usa, quase não há o que converter.

Um arquivo `.glb` é tudo isso em um só: o JSON, os bytes e as imagens. É o mais prático para guardar e enviar.

## Ler com a cgltf

A **cgltf** é um arquivo `.h` só, de licença MIT. É a mesma que a raylib usa por dentro:

```cpp ler.cpp
#include <print>
#define CGLTF_IMPLEMENTATION
#include "cgltf.h"

int main(int argc, char** argv) {
  const char* caminho = argc > 1 ? argv[1] : "bateria.gltf";
  cgltf_options opcoes{};
  cgltf_data* d = nullptr;
  if (cgltf_parse_file(&opcoes, caminho, &d) != cgltf_result_success) { std::println("não li {}", caminho); return 1; }
  if (cgltf_load_buffers(&opcoes, d, caminho) != cgltf_result_success || cgltf_validate(d) != cgltf_result_success) {
    std::println("arquivo incompleto ou inválido");
    cgltf_free(d);
    return 1;
  }

  for (std::size_t n = 0; n < d->nodes_count; ++n) {
    const cgltf_node& no = d->nodes[n];
    if (!no.mesh) continue;
    float m[16];
    cgltf_node_transform_world(&no, m);                       // já soma os pais
    std::println("{} em ({}, {}, {})", no.name, m[12], m[13], m[14]);

    for (std::size_t p = 0; p < no.mesh->primitives_count; ++p) {
      const cgltf_primitive& pr = no.mesh->primitives[p];
      const cgltf_accessor* pos = cgltf_find_accessor(&pr, cgltf_attribute_type_position, 0);
      std::println("  material {}, {} pontos, {} triângulos", pr.material->name, pos->count, pr.indices->count / 3);
      std::println("  altura: {} a {}", pos->min[1], pos->max[1]);
      float topo[3];
      cgltf_accessor_read_float(pos, 4, topo, 3);
      std::println("  ponto 4: ({}, {}, {})", topo[0], topo[1], topo[2]);
    }
  }
  cgltf_free(d);
}
```

```bash
g++ -std=c++23 ler.cpp -o ler && ./ler
```

```text saída
bateria em (3, 0, 2)
  material verde, 5 pontos, 6 triângulos
  altura: 0 a 1
  ponto 4: (0, 1, 0)
```

`cgltf_validate` confere se as fatias cabem no arquivo e se os índices apontam para pontos que existem. Chame sempre, porque um modelo baixado da internet pode vir estragado.

Em um jogo pequeno com raylib, `LoadModel("bateria.glb")` já faz tudo. O leitor próprio aparece quando você escreve o **conversor** do seu formato, como em [O caminho de um asset](/conceitos/o-caminho-de-um-asset-ate-o-jogo).

## FBX: o vizinho antigo

O FBX não tem descrição pública oficial. A Autodesk oferece um kit próprio para lê-lo, com licença dela. Muita gente hoje usa a **ufbx**, de código aberto, com um `.c` e um `.h`, que lê as versões binárias e de texto.

| | glTF | FBX |
| --- | --- | --- |
| Descrição pública | Sim, do grupo Khronos | Não |
| Pensado para | Entregar ao jogo ou à página | Trocar entre programas de arte |
| Materiais | PBR, bem definidos | Variam de programa para programa |
| Eixo para cima | Y, sempre | O arquivo diz qual |
| Unidade | Metro, sempre | O arquivo diz qual; muitas vezes, centímetro |
| Comum em | Web, Godot, engines próprias | Unity, Unreal, Maya, bibliotecas de animação |

Existe ainda a **Assimp**, que lê dezenas de formatos e é útil em ferramentas. Para o jogo em si, ela é grande demais.

## Chegou deitado, gigante ou do avesso

| O que se vê | Causa | Conserto |
| --- | --- | --- |
| Deitado de costas | Um usa Z para cima, outro usa Y | Girar 90 graus no eixo X, no conversor |
| Espelhado, texto ao contrário | Mão direita contra mão esquerda | Inverter um eixo **e** a ordem dos triângulos |
| Cem vezes maior | Centímetro lido como metro | Multiplicar por 0,01 |
| Dá para ver por dentro | Ordem dos triângulos trocada | Inverter dois índices de cada triângulo |

Corrija **uma vez, no conversor**. Não compense girando cada objeto na fase, senão a correção se espalha pelo jogo inteiro. A tabela dos eixos de cada engine está em [Vetores 2D e 3D](/conceitos/vetores-2d-e-3d).

> [!atencao] Modelo baixado tem dono
>
> Antes de usar um modelo da internet, leia a licença e guarde uma cópia dela junto do arquivo. "Grátis para baixar" não quer dizer "livre para vender no seu jogo".
