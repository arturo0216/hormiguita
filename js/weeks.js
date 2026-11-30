/* Hormiguita — semanas y la única configuración de la FUM.
   FUM_CONFIG: "AAAA-MM-DD" cuando se sepa el primer día de la última
   menstruación, o null mientras sea desconocida. La pantalla también
   puede guardarla en localStorage (tiene prioridad sobre esta constante).
   Con null, la semana y la FPP que se ven son el ejemplo aprobado. */
(function () {
  var rows = [
    [4, "amapola", "una semilla de amapola", true, "Cabe en la imaginación, apenas como una semilla."],
    [5, "ajonjoli", "una semilla de ajonjolí", true, "Sigue siendo diminuta: una semilla basta para contarlo."],
    [6, "lenteja", "una lenteja", true, ""],
    [7, "arandano", "un arándano", false, "Un arándano ayuda a imaginar algo que todavía es mínimo."],
    [8, "frambuesa", "una frambuesa", true, "La frambuesa es solo una imagen para el tamaño."],
    [9, "cereza", "una cereza", false, "Una cereza da una idea cotidiana, nada más."],
    [10, "fresa", "una fresa", false, "Una fresa sirve para conversar del tamaño, no para medirlo."],
    [11, "higo", "un higo", false, "Un higo es una comparación amable."],
    [12, "lima", "una lima", true, "Una lima ya se puede imaginar en la palma."],
    [13, "limon", "un limón", false, "Un limón cierra esta comparación del primer tramo."],
    [14, "ciruela", "una ciruela", false, "Una ciruela abre otra manera de imaginarlo."],
    [15, "manzana", "una manzana", false, "Una manzana es fácil de visualizar en la cocina."],
    [16, "aguacate", "un aguacate", false, "Un aguacate da una escala cotidiana."],
    [17, "pera", "una pera", false, "Una pera es solo una imagen."],
    [18, "camote", "un camote", false, "Un camote ayuda a seguir la comparación."],
    [19, "mango", "un mango", false, "Un mango es una referencia de la mesa, no del consultorio."],
    [20, "platano", "un plátano", false, "Vamos a la mitad de este calendario de comparaciones."],
    [21, "zanahoria", "una zanahoria", false, "Una zanahoria alarga la imagen."],
    [22, "papaya", "una papaya", false, "Una papaya ya pide las dos manos en la imaginación."],
    [23, "toronja", "una toronja", false, "Una toronja es otra comparación de cocina."],
    [24, "mazorca", "una mazorca", false, "Una mazorca marca esta semana en el jardín."],
    [25, "coliflor", "una coliflor", false, "Una coliflor es fácil de imaginar y no sustituye una ecografía."],
    [26, "lechuga", "una lechuga", false, "Una lechuga ocupa más espacio en la mente."],
    [27, "col", "una col", false, "Una col cierra la comparación del segundo tramo."],
    [28, "berenjena", "una berenjena", false, "Empieza el tramo final de estas imágenes."],
    [29, "calabaza", "una calabaza", false, "Una calabaza es solo una escala casera."],
    [30, "col", "un repollo", false, "Un repollo ayuda a imaginar el volumen."],
    [31, "coco", "un coco", false, "Un coco es una comparación redonda y cotidiana."],
    [32, "calabaza", "una calabaza de invierno", false, "La calabaza de invierno es una imagen, no un dato clínico."],
    [33, "pina", "una piña", false, "Una piña ya es grande en la imaginación."],
    [34, "melon", "un melón", false, "Un melón sirve para conversarlo en casa."],
    [35, "melon-verde", "un melón verde", false, "Un melón verde es otra comparación de mercado."],
    [36, "papaya", "una papaya grande", false, "Una papaya grande sigue siendo solo una imagen."],
    [37, "acelgas", "un manojo de acelgas", false, "Un manojo de acelgas es una forma de contarlo."],
    [38, "puerro", "un puerro", false, "Un puerro alarga la comparación."],
    [39, "sandia", "una sandía", false, "Una sandía pequeña se acerca al final de estas imágenes."],
    [40, "calabaza", "una calabaza", false, "Llegamos a la comparación de la semana 40. La fecha probable sigue siendo una estimación."]
  ];

  var weeks = rows.map(function (row) {
    var semana = row[0];
    var compare = row[2];
    var lead = row[4];
    return {
      semana: semana,
      icon: "assets/fruits/" + row[1] + ".svg",
      compare: compare,
      featured: row[3],
      phrase: "¡Esta semana soy del tamaño de " + compare + "!",
      nota:
        "¡Hola! Esta semana soy del tamaño de " +
        compare +
        ". Arturo, tú también puedes registrar cómo se siente Aylin.",
      text:
        semana === 6
          ? "En una semana temprana el embrión es muy pequeño. El tamaño es una comparación cotidiana, no una medida."
          : lead + " El tamaño es una comparación cotidiana, no una medida."
    };
  });

  window.HORMIGUITA = {
    FUM_CONFIG: null,
    POSITIVE_TEST: "2026-11-28",
    /* Retrato fijo del diseño aprobado (como el 29 nov 2026: FUM ilustrativa
       18 oct 2026, FPP 25 jul 2027, 238 días). No es la fecha de Aylin. */
    EXAMPLE: {
      week: 6,
      fpp: "2027-07-25",
      daysLeft: 238,
      trimester: 1
    },
    WEEKS: weeks
  };
})();
