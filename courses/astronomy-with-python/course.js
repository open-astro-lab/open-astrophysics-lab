(function () {
"use strict";

const lessons = [
  {
    id:"hello", title:"Your first line of Python", topic:"Python foundations",
    question:"Can you make Python display a message about the universe?",
    desc:"Every programmer starts by giving the computer a simple instruction. In Python, print() displays information in the output area.",
    note:"No astronomical dataset is needed yet. This first level is about seeing your code run.",
    source:"https://docs.python.org/3/tutorial/introduction.html",
    hint:"Keep the message inside quotation marks and the parentheses of print().",
    coach:"print() is a function. For now, think of it as asking Python to show something on the screen.",
    task:"Change the message to introduce yourself as an explorer of the universe.",
    data:{},
    code:'# Ask Python to display a message\nprint("Hello, universe!")',
    concepts:[["print()","Displays a message in the output area."],["Quotation marks","Tell Python that the words are text, not code."]],
    walkthrough:[["print(\"Hello, universe!\")","Python displays the text between the quotation marks."]],
    try:"Replace the message with: I am learning Python for astronomy."
  },
  {
    id:"more-print", title:"Print more than one message", topic:"Python foundations",
    question:"Can Python display several lines of an astronomy-themed introduction?",
    desc:"A program can contain more than one instruction. Python reads these instructions from top to bottom.",
    note:"You are still learning how to communicate with Python before working with scientific data.",
    source:"https://docs.python.org/3/tutorial/introduction.html",
    hint:"Write a separate print() statement for each line.",
    coach:"Each print() call creates an output line. The order of your instructions determines the order of the messages.",
    task:"Add a third line that says what you are most curious about in space.",
    data:{},
    code:'# Display three short messages\nprint("Welcome to the observatory!")\nprint("Today we are learning Python.")\nprint("The universe is full of questions.")',
    concepts:[["Multiple instructions","A program can run several statements in sequence."],["Top to bottom","Python normally executes statements in the order they appear."]],
    walkthrough:[["print(\"Welcome...\")","Displays the first message."],["print(\"Today...\")","Displays the second message on a new line."],["print(\"The universe...\")","Displays the final message."]],
    try:"Add one more print() statement about a planet, star, or galaxy."
  },
  {
    id:"comments", title:"Leave notes with comments", topic:"Python foundations",
    question:"How can you leave an explanation inside code without making Python run it?",
    desc:"Programmers leave comments to explain what a line does. In Python, a comment begins with the # symbol.",
    note:"Comments are notes for people reading the program. Python ignores the comment when it runs the code.",
    source:"https://docs.python.org/3/reference/lexical_analysis.html#comments",
    hint:"Put # before the explanation. Keep the actual print() statement on its own line.",
    coach:"Clear comments are especially useful in science: they help someone understand what a calculation or visualisation is meant to do.",
    task:"Write a comment above the print() statement explaining what the program displays.",
    data:{},
    code:'# This line introduces a small astronomy program\nprint("Looking up at the night sky")  # Display a message',
    concepts:[["The # symbol","Starts a comment that Python does not execute."],["Readable code","Comments explain the purpose of instructions."]],
    walkthrough:[["# This line...","A note for the person reading the code."],["print(...)","An instruction Python actually runs."],["# Display a message","A short note at the end of the line."]],
    try:"Add a comment explaining why Python is useful in astronomy."
  },
  {
    id:"numbers", title:"Work with numbers", topic:"Python foundations",
    question:"Can Python display measurements as well as words?",
    desc:"Astronomy uses numbers constantly: distances, temperatures, brightness measurements and time. Python can work with whole numbers and decimal numbers.",
    note:"The values in this level are simple examples, not a complete scientific dataset.",
    source:"https://docs.python.org/3/tutorial/introduction.html#numbers",
    hint:"Numbers do not need quotation marks when you want Python to treat them as numbers.",
    coach:"A number inside quotation marks is text. A number without quotation marks can be used in calculations.",
    task:"Change the distance value and run the program again.",
    data:{},
    code:'# A simple example measurement\ndistance_au = 1.0\nprint(distance_au)',
    concepts:[["Integers","Whole numbers such as 8 or 2026."],["Floats","Decimal numbers such as 1.0 or 0.25."],["Numbers vs text","Quotation marks turn a number into text."]],
    walkthrough:[["distance_au = 1.0","Stores a decimal number in a named variable."],["print(distance_au)","Displays the stored number."]],
    try:"Change 1.0 to 5.2. This is approximately Jupiter's average distance from the Sun in astronomical units."
  },
  {
    id:"arithmetic", title:"Let Python calculate", topic:"Python foundations",
    question:"Can Python calculate a simple difference between two measurements?",
    desc:"Python can add, subtract, multiply and divide. These operations will become useful when exploring real astronomical quantities.",
    note:"This is a deliberately small arithmetic example. The numbers are illustrative.",
    source:"https://docs.python.org/3/tutorial/introduction.html#using-python-as-a-calculator",
    hint:"Use - for subtraction and / for division.",
    coach:"Let the computer handle repetitive arithmetic, but make sure you understand what the calculation means and which units belong to the answer.",
    task:"Change the two values and predict the difference before running the code.",
    data:{},
    code:'# Two example distances in AU\nearth_distance = 1.0\nmars_distance = 1.52\n\n# Calculate the difference\ndifference = mars_distance - earth_distance\nprint("Difference:", difference, "AU")',
    concepts:[["+ and -","Addition and subtraction."],["* and /","Multiplication and division."],["Parentheses","Group parts of a calculation when needed."]],
    walkthrough:[["earth_distance = 1.0","Stores the first value."],["mars_distance = 1.52","Stores the second value."],["difference = mars_distance - earth_distance","Subtracts the first value from the second."],["print(...)","Displays the answer and its unit."]],
    try:"Calculate the sum of the two example distances using +."
  },
  {
    id:"variables", title:"Give values useful names", topic:"Python foundations",
    question:"How can you store a measurement once and reuse it?",
    desc:"A variable is a name connected to a value. Good variable names make scientific code easier to read.",
    note:"The example uses an approximate value for the speed of light in kilometres per second.",
    source:"https://docs.python.org/3/tutorial/introduction.html#first-steps-towards-programming",
    hint:"Create a variable with a clear name, use = to assign a value, then print the name.",
    coach:"A variable name should describe what the value represents. Include units in the name when that helps avoid confusion.",
    task:"Create a variable called moon_distance_km and store 384400 in it.",
    data:{},
    code:'# Store an approximate scientific value\nspeed_of_light_km_s = 299792\n\n# Display the value\nprint(speed_of_light_km_s)',
    concepts:[["Variable","A reusable name for a value."],["Assignment =","Stores the value on the right under the name on the left."],["Naming","Use clear names that describe the quantity."]],
    walkthrough:[["speed_of_light_km_s = 299792","Creates a variable and stores a number."],["print(speed_of_light_km_s)","Displays the value stored in that variable."]],
    try:"Create a second variable for the number of planets in the Solar System and print it."
  },
  {
    id:"text-values", title:"Store names and labels", topic:"Python foundations",
    question:"How can you store the name of a planet and use it in a sentence?",
    desc:"Text values are called strings. Strings are useful for planet names, object identifiers, labels and chart titles.",
    note:"This level combines simple text with a variable.",
    source:"https://docs.python.org/3/tutorial/introduction.html#strings",
    hint:"Put text inside quotation marks. You can print more than one item by separating items with commas.",
    coach:"A string is text. A number is numeric data. Keeping the distinction clear prevents many beginner errors.",
    task:"Change the planet name to Saturn and the sentence to match.",
    data:{},
    code:'# Store the name of a planet\nplanet = "Earth"\n\n# Use the name in an output message\nprint("Our home planet is", planet)',
    concepts:[["String","A piece of text written inside quotation marks."],["Comma in print()","Lets print() display several items with spaces between them."]],
    walkthrough:[["planet = \"Earth\"","Stores a text value."],["print(\"Our home planet is\", planet)","Combines a fixed message with the stored name in the output."]],
    try:"Create a variable called star and store the text Sun in it."
  },
  {
    id:"lists", title:"Keep measurements in a list", topic:"Python foundations",
    question:"How can you keep several measurements together?",
    desc:"A list stores multiple values in one place. Astronomers often work with collections of observations, such as the temperatures of several planets.",
    note:"These are rounded example temperatures in degrees Celsius.",
    source:"https://docs.python.org/3/tutorial/introduction.html#lists",
    hint:"Lists use square brackets [ ] and commas between values.",
    coach:"The order of values matters. In this example, each temperature is in the same order as the planet names.",
    task:"Add another number to the temperature list and run the code.",
    data:{},
    code:'# A small list of example planet temperatures\ntemperatures_c = [167, 464, 15, -65]\n\n# Display the complete list\nprint(temperatures_c)',
    concepts:[["List","A collection of values inside square brackets."],["Comma","Separates one list item from the next."],["Consistent order","Matching lists must keep corresponding values in the same order."]],
    walkthrough:[["temperatures_c = [...]","Creates a list of four numeric values."],["print(temperatures_c)","Displays every item in the list."]],
    try:"Create a list called planets with the names Mercury, Venus, Earth and Mars."
  },
  {
    id:"indexing", title:"Choose one item from a list", topic:"Python foundations",
    question:"How can you select one planet from a list?",
    desc:"Python uses an index to identify an item's position in a list. The first item has index 0, not 1.",
    note:"This example uses a short list of planet names.",
    source:"https://docs.python.org/3/tutorial/introduction.html#lists",
    hint:"Use planets[0] for the first item and planets[1] for the second.",
    coach:"Python's zero-based indexing is common in programming. It may feel unusual at first, so practise reading the index carefully.",
    task:"Print the third planet in the list. Remember that its index is 2.",
    data:{},
    code:'# Store four planet names\nplanets = ["Mercury", "Venus", "Earth", "Mars"]\n\n# Select the first item (index 0)\nprint(planets[0])',
    concepts:[["Index","A number that identifies an item's position."],["Zero-based counting","The first item is at index 0."],["Square brackets","Select an item from a list."]],
    walkthrough:[["planets = [...]","Creates an ordered list."],["planets[0]","Selects the first item."],["print(...)","Displays the selected planet."]],
    try:"Print planets[2] and check that it displays Earth."
  },
  {
    id:"length", title:"Count items with len()", topic:"Python foundations",
    question:"How can Python tell you how many objects are in a list?",
    desc:"The len() function counts the number of items in a list or the number of characters in a string.",
    note:"The list contains four planet names.",
    source:"https://docs.python.org/3/library/functions.html#len",
    hint:"Put the list name inside len(), then print the result.",
    coach:"Counting values is a small but essential step in data analysis. It helps you check how much data you are working with.",
    task:"Add Jupiter to the list. How does the count change?",
    data:{},
    code:'# A short list of planets\nplanets = ["Mercury", "Venus", "Earth", "Mars"]\n\n# Count the items in the list\nnumber_of_planets = len(planets)\nprint("Number of planets:", number_of_planets)',
    concepts:[["len()","Returns the number of items in a list."],["Count","The result is an integer."],["Reuse","Store the count in a variable if you need it later."]],
    walkthrough:[["planets = [...]","Creates a list."],["number_of_planets = len(planets)","Counts how many names are in the list."],["print(...)","Displays the count."]],
    try:"Use len() to count the characters in the word astronomy."
  },
  {
    id:"loops", title:"Repeat an instruction with a loop", topic:"Python foundations",
    question:"Can Python display every planet without repeating print() by hand?",
    desc:"A for loop repeats an indented block once for each item in a collection.",
    note:"This is the first step towards processing a whole dataset.",
    source:"https://docs.python.org/3/tutorial/controlflow.html#for-statements",
    hint:"The pattern is: for planet in planets: followed by an indented print(planet).",
    coach:"Indentation matters in Python. The indented line belongs to the loop and runs once for every item.",
    task:"Add Jupiter to the list and run the loop again.",
    data:{},
    code:'# A list of planets\nplanets = ["Mercury", "Venus", "Earth", "Mars"]\n\n# Repeat the indented instruction for each planet\nfor planet in planets:\n    print(planet)',
    concepts:[["for","Begins a loop over a collection."],["in","Connects the loop variable to the collection."],["Indentation","Shows which instructions belong inside the loop."]],
    walkthrough:[["for planet in planets:","Takes each item from the list in turn."],["    print(planet)","Displays the current item. The indentation is required."]],
    try:"Change the loop so it prints: I am learning about Mercury, and so on."
  },
  {
    id:"first-plot", title:"Your first astronomical chart", topic:"Visualisation foundations",
    question:"Can you turn a few planet measurements into a picture?",
    desc:"A chart helps us see values rather than only read them. The course provides a simple plot() command so you can focus on the data and the meaning of the graph before learning plotting-library details.",
    note:"Four rounded example temperatures in degrees Celsius. The plot() command is provided by the course workspace.",
    source:"https://matplotlib.org/stable/tutorials/pyplot.html",
    hint:"Use plot(\"bar\", names, values, title, x_label, y_label).",
    coach:"A bar chart is useful for comparing separate categories. Here each bar represents one planet.",
    task:"Which planet has the highest bar? Change one temperature and run the chart again.",
    data:{},
    code:'# Planet names and example temperatures\nplanets = ["Mercury", "Venus", "Earth", "Mars"]\ntemperatures_c = [167, 464, 15, -65]\n\n# Draw a bar chart\nplot("bar", planets, temperatures_c,\n     "Example planet temperatures",\n     "Planet", "Temperature (°C)")',
    concepts:[["Visualisation","A graph turns data into a visual form."],["Bar chart","Compares values across named categories."],["plot()","The course helper draws the chart from your x and y values."]],
    walkthrough:[["planets = [...]","Provides the category labels for the horizontal axis."],["temperatures_c = [...]","Provides one value for each planet."],["plot(\"bar\", ...)","Creates a bar chart with a title and axis labels."]],
    try:"Change the chart title to My first space data chart."
  },
  {
    id:"line-chart", title:"Show change with a line graph", topic:"Visualisation foundations",
    question:"How can a graph show a quantity changing over time?",
    desc:"Line graphs are useful for ordered measurements, such as a star's brightness recorded on different nights or the Moon's illumination through its phases.",
    note:"The values are a simplified example of changing illumination, not a dated ephemeris.",
    source:"https://matplotlib.org/stable/tutorials/pyplot.html",
    hint:"Use plot(\"line\", time, illumination, ...). Keep each time value matched to its illumination value.",
    coach:"A line connects measurements in order. It can make trends and repeating patterns easier to notice.",
    task:"Change one illumination value and observe how the line changes.",
    data:{},
    code:'# Points in a simplified lunar cycle\nphase_number = [0, 1, 2, 3, 4, 5, 6, 7]\nillumination = [0, 0.15, 0.5, 0.85, 1, 0.85, 0.5, 0.15]\n\n# Show how illumination changes\nplot("line", phase_number, illumination,\n     "Simplified Moon illumination",\n     "Step in lunar cycle", "Illuminated fraction")',
    concepts:[["Line graph","Shows how values change across an ordered sequence."],["Paired values","Each x value must match the y value at the same position."],["Trend","The overall direction or pattern shown by the data."]],
    walkthrough:[["phase_number = [...]","Stores the order of the example observations."],["illumination = [...]","Stores the matching illuminated fractions."],["plot(\"line\", ...)","Draws a line through the paired measurements."]],
    try:"Change the final illumination value to 0.3 and compare the shape."
  },
  {
    id:"scatter", title:"Look for relationships with scatter plots", topic:"Visualisation foundations",
    question:"Do planets farther from the Sun tend to have different average temperatures?",
    desc:"A scatter plot places each pair of measurements as a point. It helps us inspect whether two quantities may be related.",
    note:"Rounded planetary reference values. Mean temperatures are approximate and depend on how they are defined.",
    source:"https://nssdc.gsfc.nasa.gov/planetary/factsheet/",
    hint:"Distance belongs on the x-axis and temperature on the y-axis. Use plot(\"scatter\", distance, temperature, ...).",
    coach:"A pattern in a graph does not automatically prove cause and effect. Venus is a useful exception to a simple distance-only explanation.",
    task:"Find Venus on the plot. Why is it hotter than Mercury even though it is farther from the Sun?",
    data:{},
    code:'# Distance from the Sun (AU) and approximate temperature (°C)\ndistance_au = [0.39, 0.72, 1.0, 1.52]\ntemperature_c = [167, 464, 15, -65]\n\n# Each point is one planet\nplot("scatter", distance_au, temperature_c,\n     "Planet distance and temperature",\n     "Distance from Sun (AU)", "Temperature (°C)")',
    concepts:[["Scatter plot","Shows paired numerical measurements as points."],["x-axis","The horizontal axis; here it represents distance."],["y-axis","The vertical axis; here it represents temperature."]],
    walkthrough:[["distance_au = [...]","Stores the x values."],["temperature_c = [...]","Stores the matching y values."],["plot(\"scatter\", ...)","Draws one point for each paired measurement."]],
    try:"Add Jupiter's distance (5.2 AU) and approximate temperature (-110 °C) to both lists."
  },
  {
    id:"chart-labels", title:"Make a chart understandable", topic:"Visualisation foundations",
    question:"What makes a scientific graph clear to someone seeing it for the first time?",
    desc:"A useful chart needs a descriptive title, labelled axes and units. Without them, a reader may not know what the points or bars represent.",
    note:"The values are a small teaching sample. Good labels are part of scientific communication, not decoration.",
    source:"https://www.nature.com/articles/d41586-020-02967-3",
    hint:"Look at the final three text arguments in plot(): title, x-axis label and y-axis label.",
    coach:"A graph should communicate its subject and units without requiring the reader to guess. Avoid vague labels such as value or data.",
    task:"Rewrite the title and both axis labels so a student unfamiliar with the code can understand the graph.",
    data:{},
    code:'# A tiny dataset\nplanets = ["Mercury", "Venus", "Earth", "Mars"]\norbital_period_days = [88, 225, 365, 687]\n\n# Clear title and units help readers\nplot("bar", planets, orbital_period_days,\n     "Orbital periods of the inner planets",\n     "Planet", "Orbital period (days)")',
    concepts:[["Title","States what the visualisation shows."],["Axis labels","Explain what each axis represents."],["Units","Tell the reader how a quantity is measured."]],
    walkthrough:[["\"Orbital periods...\"","The chart title tells the reader the topic."],["\"Planet\"","The horizontal axis contains planet names."],["\"Orbital period (days)\"","The vertical axis gives the quantity and its unit."]],
    try:"Change the chart to compare the planets' distances from the Sun in AU."
  },
  {
    id:"crater-chart", title:"Visualise lunar crater sizes", topic:"Astronomy visualisations",
    question:"How do the diameters of a few well-known lunar craters compare?",
    desc:"Now apply your Python foundations to a small astronomy dataset. The names and diameters are kept in matching lists so each bar belongs to the correct crater.",
    note:"Rounded approximate diameters for a selected set of named craters. This is a small teaching sample, not a complete or statistically representative lunar survey.",
    source:"https://planetarynames.wr.usgs.gov/",
    hint:"Use a bar chart. The crater names are the categories and the diameters are the values.",
    coach:"Always check that paired lists have the same length and order. A graph can look plausible even when its labels have accidentally become mismatched.",
    task:"Which crater is largest in this sample? Does the sample tell us the average size of all lunar craters?",
    data:{},
    code:'# Names and approximate diameters in kilometres\ncraters = ["Tycho", "Copernicus", "Plato", "Clavius"]\ndiameter_km = [85, 93, 101, 225]\n\n# Compare the crater diameters\nplot("bar", craters, diameter_km,\n     "Diameters of selected lunar craters",\n     "Crater", "Diameter (km)")',
    concepts:[["Astronomical catalogue","A list of objects and measured or reference properties."],["Paired lists","Each crater name matches the diameter at the same position."],["Sample limitation","A few selected craters cannot represent every crater on the Moon."]],
    walkthrough:[["craters = [...]","Stores the object names."],["diameter_km = [...]","Stores the corresponding diameters."],["plot(\"bar\", ...)","Compares the selected crater sizes."]],
    try:"Add Aristarchus with an approximate diameter of 40 km."
  },
  {
    id:"moon-map", title:"Map crater positions", topic:"Astronomy visualisations",
    question:"Can latitude and longitude help us plot where lunar craters are located?",
    desc:"A scatter plot can display positions. Longitude is used for the horizontal axis and latitude for the vertical axis in this simple coordinate view.",
    note:"Approximate coordinates for selected named lunar features. This is not a complete lunar map or a crater-density survey.",
    source:"https://planetarynames.wr.usgs.gov/",
    hint:"Use plot(\"scatter\", longitude, latitude, ...). The coordinates at the same index belong to the same crater.",
    coach:"A coordinate plot is a simplified view. It does not account for map projection or the full geometry of the Moon.",
    task:"Do these selected craters appear evenly spread? Why would a much larger sample be needed to study crater distribution?",
    data:{},
    code:'# Approximate coordinates of selected craters\nlongitude = [-11.2, -20.1, -9.3, -14.4]\nlatitude = [-43.3, 9.7, 51.6, -58.4]\n\n# Plot longitude against latitude\nplot("scatter", longitude, latitude,\n     "Selected lunar crater positions",\n     "Longitude (degrees)", "Latitude (degrees)")',
    concepts:[["Coordinates","Latitude and longitude describe a position."],["Scatter plot","Each point represents one crater location."],["Projection","A flat graph is a simplified representation of a curved surface."]],
    walkthrough:[["longitude = [...]","Stores horizontal coordinates."],["latitude = [...]","Stores matching vertical coordinates."],["plot(\"scatter\", ...)","Places each coordinate pair as a point."]],
    try:"Add one more matching longitude and latitude pair to the lists."
  },
  {
    id:"light-curve", title:"Visualise a variable star", topic:"Astronomy visualisations",
    question:"What does a star's changing brightness look like over time?",
    desc:"A light curve plots brightness measurements against time. Astronomers use light curves to investigate variable stars, eclipses and transiting planets.",
    note:"Simulated teaching measurements, not observations of a named star. Astronomical magnitude runs backwards: a smaller magnitude means a brighter object.",
    source:"https://www.aavso.org/variable-star-observing",
    hint:"Use a line graph with time on the x-axis and magnitude on the y-axis.",
    coach:"Always read the axis label carefully. Magnitude is a logarithmic scale where lower values correspond to greater brightness.",
    task:"Where is the star brightest in this example? What additional observations would help you estimate a real period?",
    data:{},
    code:'# Time in days and simulated magnitude\ntime_days = [0, 1, 2, 3, 4, 5, 6]\nmagnitude = [10.4, 10.1, 9.8, 9.7, 10.0, 10.3, 10.4]\n\n# Plot the light curve\nplot("line", time_days, magnitude,\n     "A simulated variable-star light curve",\n     "Time (days)", "Magnitude (lower = brighter)")',
    concepts:[["Light curve","A graph of brightness measurements over time."],["Magnitude","An astronomical brightness scale; smaller values are brighter."],["Time series","Measurements arranged in time order."]],
    walkthrough:[["time_days = [...]","Stores the observation times."],["magnitude = [...]","Stores the matching brightness measurements."],["plot(\"line\", ...)","Shows how the measured magnitude changes over time."]],
    try:"Add an eighth time point and a matching magnitude."
  },
  {
    id:"spectrum", title:"Plot a simple stellar spectrum", topic:"Astronomy visualisations",
    question:"How can we visualise the intensity of starlight at different wavelengths?",
    desc:"A spectrum is a graph of intensity against wavelength. Absorption features appear as dips in the spectrum and can help astronomers investigate the matter in a star's atmosphere.",
    note:"Synthetic teaching values created to demonstrate a spectrum. The dips are not identified with specific atomic transitions and this is not an observed stellar spectrum.",
    source:"https://www.sdss.org/dr18/spectro/spectro_basics/",
    hint:"Wavelength goes on the x-axis and relative intensity goes on the y-axis. Use a line graph.",
    coach:"A plotted dip is not enough to identify an element. Real line identification requires calibrated wavelengths and comparison with laboratory reference data.",
    task:"Point out a dip in the graph. What additional information would be needed to identify the absorption feature?",
    data:{},
    code:'# Wavelength in nanometres and relative intensity\nwavelength_nm = [400, 420, 440, 460, 480, 500, 520, 540, 560]\nintensity = [0.72, 0.78, 0.84, 0.48, 0.86, 0.91, 0.43, 0.90, 0.93]\n\n# Plot intensity across wavelength\nplot("line", wavelength_nm, intensity,\n     "A simplified stellar spectrum",\n     "Wavelength (nm)", "Relative intensity")',
    concepts:[["Spectrum","Intensity displayed as a function of wavelength."],["Wavelength","A property of light often measured in nanometres or angstroms."],["Absorption feature","A dip in intensity relative to the surrounding continuum."]],
    walkthrough:[["wavelength_nm = [...]","Stores the wavelength values."],["intensity = [...]","Stores the matching intensity values."],["plot(\"line\", ...)","Connects the samples to show the spectrum's shape."]],
    try:"Change one intensity value to make a deeper dip, then run the code."
  },
  {
    id:"transit", title:"Explore an exoplanet transit", topic:"Astronomy visualisations",
    question:"How can a small dip in a star's brightness reveal a planet passing in front of it?",
    desc:"A transit light curve shows a star's measured brightness as a planet crosses in front of it. The dip is small, but a careful graph can make the pattern visible.",
    note:"Simulated normalised-flux values for a simple transit-shaped signal. This is not an observation of a real star or planet.",
    source:"https://exoplanetarchive.ipac.caltech.edu/",
    hint:"Plot time on the x-axis and normalised flux on the y-axis. Look for the dip near the middle.",
    coach:"A dip can have causes other than a planet. Astronomers check whether the signal repeats and investigate instrumental or stellar effects.",
    task:"Describe the shape of the dip. Why would astronomers want to observe another transit?",
    data:{},
    code:'# Time and simulated normalised stellar flux\ntime = [-2, -1.5, -1, -0.5, -0.2, 0, 0.2, 0.5, 1, 1.5, 2]\nflux = [1.0, 1.0, 1.0, 0.99, 0.96, 0.94, 0.96, 0.99, 1.0, 1.0, 1.0]\n\n# Plot the transit-like dip\nplot("line", time, flux,\n     "A simulated exoplanet transit",\n     "Time from transit centre", "Normalised flux")',
    concepts:[["Transit","A planet passes between its star and the observer."],["Normalised flux","Brightness expressed relative to a reference level."],["Transit light curve","A graph that can reveal a temporary dip in starlight."]],
    walkthrough:[["time = [...]","Stores the time relative to the centre of the event."],["flux = [...]","Stores the matching brightness values."],["plot(\"line\", ...)","Shows the temporary decrease and recovery in brightness."]],
    try:"Make the central flux value 0.90. How does the transit depth appear to change?"
  },
  {
    id:"mini-project", title:"Your first independent astronomy visualisation", topic:"Independent investigation",
    question:"Can you choose a small astronomy question, make a graph and explain what it shows?",
    desc:"Bring together the skills from all twenty levels. Choose a dataset below, write a question, make a chart and explain both what the visualisation suggests and what it cannot establish.",
    note:"The supplied planetary values are rounded teaching references. Your conclusion should stay within the limits of this small dataset.",
    source:"https://nssdc.gsfc.nasa.gov/planetary/factsheet/",
    hint:"Start with one question. Choose two matching lists, select a chart type, add a useful title and axis labels, then write a short conclusion in comments.",
    coach:"A good scientific visualisation is not just attractive. It is honest about units, sources, sample size and limitations.",
    task:"Write two comments below your chart: one describing a pattern and one describing a limitation.",
    data:{},
    code:'# Choose a small planetary dataset\nplanets = ["Mercury", "Venus", "Earth", "Mars"]\ndistance_au = [0.39, 0.72, 1.0, 1.52]\ntemperature_c = [167, 464, 15, -65]\n\n# Make your own visualisation\nplot("scatter", distance_au, temperature_c,\n     "My planetary investigation",\n     "Distance from Sun (AU)", "Temperature (°C)")\n\n# Pattern I notice: write your observation here\n# Limitation: this is only a small teaching sample',
    concepts:[["Question","A clear question guides the choice of data and graph."],["Visual evidence","Describe the pattern that is actually visible."],["Limitation","Explain what the sample or method cannot establish."]],
    walkthrough:[["planets = [...]","Names the objects in your sample."],["distance_au and temperature_c","Provide two matching measurements."],["plot(\"scatter\", ...)","Displays the relationship between the measurements."],["Comments at the end","Record your interpretation and one limitation."]],
    try:"Change the question and graph to compare a different pair of quantities. Keep the labels and units accurate."
  }
];

let runnerFrame = null, runnerLoading = null, pendingRun = null, runCounter = 0;
let current = 0, completed = new Set();
const $ = id => document.getElementById(id);

function renderLearningMaterial(lesson) {
  $("py-learning-intro").textContent = lesson.desc;
  $("py-learning-concepts").innerHTML = "";
  $("py-learning-walkthrough").innerHTML = "";
  lesson.concepts.forEach(item => {
    const article = document.createElement("article");
    const strong = document.createElement("strong");
    const p = document.createElement("p");
    strong.textContent = item[0]; p.textContent = item[1];
    article.append(strong, p); $("py-learning-concepts").appendChild(article);
  });
  lesson.walkthrough.forEach(item => {
    const article = document.createElement("article");
    const code = document.createElement("code");
    const p = document.createElement("p");
    code.textContent = item[0]; p.textContent = item[1];
    article.append(code, p); $("py-learning-walkthrough").appendChild(article);
  });
  $("py-learning-try").textContent = lesson.try;
}

function showLesson(index) {
  current = Math.max(0, Math.min(lessons.length - 1, index));
  const lesson = lessons[current];
  $("py-kicker").textContent = "LEVEL " + String(current + 1).padStart(2, "0") + " OF " + lessons.length;
  $("py-title").textContent = lesson.title;
  $("py-level").textContent = lesson.topic;
  $("py-question").textContent = lesson.question;
  $("py-description").textContent = lesson.desc;
  renderLearningMaterial(lesson);
  $("py-data-note").textContent = lesson.note;
  $("py-source").href = lesson.source;
  $("py-code").value = lesson.code;
  $("py-coach-title").textContent = "Think like a programmer";
  $("py-coach-text").textContent = lesson.coach;
  $("py-task").textContent = lesson.task;
  $("py-console").textContent = "Run your code to see the result here.";
  $("py-chart").innerHTML = "<span>Your visualisation will appear here when your code creates one.</span>";
  $("py-runtime").textContent = runnerFrame ? "Python runner ready." : "Python runtime loads when you run your first level.";
  document.querySelectorAll(".py-lesson-btn").forEach((button, n) => button.classList.toggle("active", n === current));
  $("py-prev").disabled = current === 0;
  $("py-next").disabled = current === lessons.length - 1;
  $("py-mark").textContent = completed.has(lesson.id) ? "✓ Level completed" : "Mark level complete";
}

function renderNav() {
  const nav = $("py-lessons");
  nav.innerHTML = "";
  lessons.forEach((lesson, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "py-lesson-btn";
    button.innerHTML = '<span class="py-lesson-number">' + String(index + 1).padStart(2, "0") + '</span><span class="py-lesson-name"></span><span class="py-tick">' + (completed.has(lesson.id) ? "✓" : "") + '</span>';
    button.querySelector(".py-lesson-name").textContent = lesson.title;
    button.addEventListener("click", () => showLesson(index));
    nav.appendChild(button);
  });
  $("py-complete").textContent = completed.size + " / " + lessons.length;
}

function loadRuntime() {
  if (runnerLoading) return runnerLoading;
  $("py-runtime").textContent = "Preparing the browser Python workspace…";
  runnerLoading = new Promise((resolve, reject) => {
    const frame = document.createElement("iframe");
    frame.title = "Isolated Python execution environment";
    frame.setAttribute("sandbox", "allow-scripts");
    frame.src = "runner.html?v=2";
    frame.hidden = true;
    runnerFrame = frame;
    const timeout = setTimeout(() => reject(new Error("Python runner did not initialise. Check the connection and reload the page.")), 30000);
    function receive(event) {
      if (event.source !== frame.contentWindow) return;
      const message = event.data || {};
      if (message.type === "runner-loaded") { clearTimeout(timeout); resolve(frame); }
      else if (message.type === "status") $("py-runtime").textContent = message.message;
      else if (message.type === "result" && pendingRun && message.id === pendingRun.id) {
        const done = pendingRun.resolve; pendingRun = null; done(message);
      }
    }
    window.addEventListener("message", receive);
    document.body.appendChild(frame);
  });
  return runnerLoading;
}

async function executePython(code, data) {
  const frame = await loadRuntime();
  return new Promise((resolve, reject) => {
    const id = ++runCounter;
    pendingRun = { id, resolve };
    frame.contentWindow.postMessage({ type: "run", id, code, data }, "*");
    setTimeout(() => {
      if (pendingRun && pendingRun.id === id) { pendingRun = null; reject(new Error("Execution timed out. Try a shorter program.")); }
    }, 60000);
  });
}

function drawPlot(kind, x, y, title, xlabel, ylabel) {
  if (x && typeof x.toJs === "function") x = x.toJs();
  if (y && typeof y.toJs === "function") y = y.toJs();
  if (!Array.isArray(x) || !Array.isArray(y) || x.length !== y.length || !x.length) throw new Error("A chart needs two non-empty lists of equal length.");
  const host = $("py-chart");
  host.innerHTML = "";
  const width = Math.max(300, host.clientWidth || 480), height = 270;
  const pad = { l: 58, r: 18, t: 34, b: 58 };
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("viewBox", "0 0 " + width + " " + height);
  svg.setAttribute("role", "img");
  svg.setAttribute("aria-label", title);
  function el(tag, attrs, value) {
    const node = document.createElementNS(ns, tag);
    Object.keys(attrs || {}).forEach(key => node.setAttribute(key, attrs[key]));
    if (value !== undefined) node.textContent = value;
    svg.appendChild(node); return node;
  }
  el("text", { x: width / 2, y: 19, "text-anchor": "middle", class: "chart-title" }, title);
  const nx = x.map((value, i) => Number.isFinite(Number(value)) ? Number(value) : i);
  const ny = y.map(Number);
  if (ny.some(value => !Number.isFinite(value))) throw new Error("The y-values must all be numbers.");
  const minX = Math.min(...nx), maxX = Math.max(...nx), minY = Math.min(...ny), maxY = Math.max(...ny);
  const dx = maxX - minX || 1, dy = maxY - minY || 1;
  const X = value => pad.l + (value - minX) / dx * (width - pad.l - pad.r);
  const Y = value => pad.t + (maxY - value) / dy * (height - pad.t - pad.b);
  for (let i = 0; i <= 4; i++) {
    const yy = pad.t + i * (height - pad.t - pad.b) / 4;
    el("line", { x1: pad.l, y1: yy, x2: width - pad.r, y2: yy, class: "chart-grid" });
  }
  el("line", { x1: pad.l, y1: pad.t, x2: pad.l, y2: height - pad.b, class: "chart-axis" });
  el("line", { x1: pad.l, y1: height - pad.b, x2: width - pad.r, y2: height - pad.b, class: "chart-axis" });
  if (kind === "bar") {
    const slot = (width - pad.l - pad.r) / x.length, barWidth = slot * 0.62;
    x.forEach((value, i) => {
      const xx = pad.l + i * slot + slot / 2;
      const yy = Y(ny[i]);
      el("rect", { x: xx - barWidth / 2, y: yy, width: barWidth, height: Math.max(1, height - pad.b - yy), rx: 3, class: "chart-bar" });
      el("text", { x: xx, y: height - pad.b + 15, "text-anchor": "middle", class: "chart-label" }, String(value).slice(0, 11));
    });
  } else if (kind === "scatter") {
    x.forEach((value, i) => el("circle", { cx: X(nx[i]), cy: Y(ny[i]), r: 4.5, class: "chart-point" }));
  } else if (kind === "line") {
    const points = x.map((value, i) => X(nx[i]) + "," + Y(ny[i])).join(" ");
    el("polyline", { points, class: "chart-line" });
    x.forEach((value, i) => el("circle", { cx: X(nx[i]), cy: Y(ny[i]), r: 3, class: "chart-point" }));
  } else {
    throw new Error('Chart type must be "bar", "line" or "scatter".');
  }
  el("text", { x: width / 2, y: height - 7, "text-anchor": "middle", class: "chart-label" }, xlabel);
  el("text", { x: 13, y: height / 2, transform: "rotate(-90 13 " + height / 2 + ")", "text-anchor": "middle", class: "chart-label" }, ylabel);
  host.appendChild(svg);
}

$("py-run").addEventListener("click", async () => {
  const button = $("py-run");
  button.disabled = true; button.textContent = "Running…";
  $("py-console").textContent = "";
  $("py-chart").innerHTML = "<span>Running your Python code…</span>";
  try {
    const result = await executePython($("py-code").value, lessons[current].data);
    if (result.error) throw new Error(result.error);
    $("py-console").textContent = (result.output || "").trim() || "Your code ran successfully. There was no printed output.";
    const plots = JSON.parse(result.plots || "[]");
    if (plots.length) plots.forEach(spec => drawPlot(spec.kind, spec.x, spec.y, spec.title, spec.xlabel, spec.ylabel));
    else $("py-chart").innerHTML = "<span>Your code ran successfully. Add a plot(...) command when you are ready to create a chart.</span>";
    $("py-runtime").textContent = "Executed in an isolated browser frame. Your code and output stay on this device.";
  } catch (error) {
    $("py-console").textContent = String(error);
    $("py-chart").innerHTML = "<span>Fix the code and run it again to see your result.</span>";
    $("py-runtime").textContent = "Execution stopped. Read the message in the console and try again.";
  } finally {
    button.disabled = false; button.textContent = "▶ Run code";
  }
});

$("py-reset").addEventListener("click", () => {
  $("py-code").value = lessons[current].code;
  $("py-runtime").textContent = "Starter code restored.";
});
$("py-hint").addEventListener("click", () => {
  $("py-coach-title").textContent = "A hint for this level";
  $("py-coach-text").textContent = lessons[current].hint;
  $("py-task").textContent = "Try applying the hint yourself before looking at the example again.";
});
$("py-mark").addEventListener("click", () => {
  completed.add(lessons[current].id);
  try { localStorage.setItem("oal-python-levels-v2", JSON.stringify([...completed])); } catch (error) {}
  renderNav(); showLesson(current);
});
$("py-prev").addEventListener("click", () => showLesson(current - 1));
$("py-next").addEventListener("click", () => showLesson(current + 1));

try {
  const saved = JSON.parse(localStorage.getItem("oal-python-levels-v2") || "[]");
  completed = new Set(saved.filter(id => lessons.some(lesson => lesson.id === id)));
} catch (error) {}
renderNav();
showLesson(0);
})();