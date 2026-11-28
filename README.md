## Estimador de edad y RUT

El estimador anterior aplicaba `1930 + 3,5 × (RUN / 1.000.000)` sin una referencia histórica documentada y restaba el resultado de 2026. El modelo actual usa el año local del navegador. Por «edad» entiende los años que una persona cumple en ese año calendario. Sin mes y día de nacimiento, su edad cumplida hoy podría ser un año menor.

### Datos de referencia

- El Registro Social de Hogares indica que, en septiembre de 2025, el Registro Civil estaba asignando RUN correlativos de la serie de los 28 millones. La infografía no especifica el número exacto. El modelo interpreta la serie como el intervalo 28.000.000 a 28.999.999 y usa su punto medio como referencia central. [RUN y enrolamiento, versión 09-09-2025](https://www.registrosocial.gob.cl/docs/Infografia_Runes_y_Enrolamiento.pdf)
- Las cifras de 2010 a 2022 corresponden a nacidos vivos observados en la tabla 1 del anuario. Para 2023 se usa el total definitivo de 174.057. Para 2024 y 2025 se usan los valores provisionales de 154.441 y 146.446. [INE, Anuario 2022](https://www.ine.gob.cl/docs/default-source/nacimientos-matrimonios-y-defunciones/publicaciones-y-anuarios/anuarios-de-estad%C3%ADsticas-vitales/anuario-de-estad%C3%ADsticas-vitales-2022.pdf) · [INE, balance 2023–2025](https://www.ine.gob.cl/sala-de-prensa/prensa/general/noticia/2026/05/27/estad%C3%ADsticas-vitales-cifras-provisionales-2025-confirman-que-los-nacimientos-en-chile-disminuyeron-un-46-9-en-32-a%C3%B1os)
- ChileAtiende describe la asignación del RUN al inscribir un nacimiento. El Registro Social de Hogares también documenta casos de asignación mediante enrolamiento. [ChileAtiende, inscripción de nacimiento](https://www.chileatiende.gob.cl/fichas/3394-inscripcion-de-nacimiento) · [Registro Social de Hogares, enrolamiento](https://www.registrosocial.gob.cl/docs/Infografia_Runes_y_Enrolamiento.pdf)

### Método y cobertura

A partir del corte del 9 de septiembre de 2025 se reconstruye una secuencia hipotética hacia atrás hasta el inicio de 2010. Cada tramo usa el total de nacimientos de ese año como aproximación al avance anual del correlativo, con un ritmo uniforme dentro del tramo. Para 2025 se toma la fracción de año transcurrida hasta el corte. La curva es continua y su pendiente cambia según los nacimientos observados. Los datos se mantienen en `src/data/rutAgeReference.ts`.

En el modo directo, el número del RUN validado se interpola en la curva central para obtener el año de nacimiento. Se repite la operación con ambos extremos de la serie publicada y se acotan los resultados a los años cubiertos. El resultado muestra las edades que se cumplirían en el año actual para esos escenarios. En el modo inverso se toma la cohorte del año de nacimiento correspondiente, se invierte la misma curva y se amplía el intervalo con esos mismos extremos. El valor central se toma del punto medio del tramo de RUN de esa cohorte. Las dos operaciones limitan los resultados a la cobertura de la curva central, sin extrapolar.

### Limitaciones

Los nacimientos observados no son una serie histórica de asignaciones de RUN. El modelo no estima el desfase por enrolamiento, inscripciones tardías, diferencias territoriales u otras asignaciones. Solo describe un escenario aproximado de inscripción cercana al nacimiento. No se encontró una tabla pública de asignaciones por cohorte que permita calibrar o medir el error del modelo. La franja muestra sensibilidad a la resolución de la referencia pública y puede quedar recortada en los extremos. No es un intervalo de confianza y el error real puede ser mayor. El número central del modo inverso es un resultado del modelo, sin dígito verificador ni comprobación de que esté asignado. Todos los cálculos se hacen localmente.
