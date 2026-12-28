'use strict';
// Each row links a concept, a fact and an application. The same source supports all four question formats.
function deck(id,title,subject,grade,icon,color,match,raw) {
  const rows=raw.trim().split('\n').map(row=>{
    const [term,fact,application,distractors]=row.split('|');
    return {term,fact,application,alt:distractors?.split('~')};
  });
  return {id,title,subject,grade,icon,color,match,rows};
}
const DECKS=[
deck('ml','Machine Learning','Computer Science',11,'Brain',0,/machine learning|random forest|data science|classification|predictive model|\bml\b|artificial intelligence|overfitting|cross.validation|gridsearch|scikit|neural net|supervised learning/i,`
Random Forest|combines the predictions of many decision trees|Which algorithm combines multiple decision trees to make a prediction?|Linear Regression~K-Means~Logistic Regression
20%|is the fraction held back for testing in an 80/20 train–test split|In an 80/20 train–test split, how much data is used for testing?|10%~80%~90%
Recall|measures the share of actual positives a classifier identifies|Which metric measures the fraction of diseased crops correctly detected?|Accuracy~Precision~Specificity
Overfitting|occurs when a model learns training noise and performs poorly on new data|What problem is suggested by very high training accuracy but low test accuracy?|Underfitting~Standardization~Random sampling
GridSearchCV|compares specified combinations of settings using cross-validation|Which scikit-learn tool can compare combinations of tree depth and forest size?|StandardScaler~NumPy~Matplotlib
StandardScaler|centers numeric features and scales them to unit variance when possible|Which tool would put rainfall and temperature on comparable scales?|GridSearchCV~Random Forest~Pillow
Precision|measures the fraction of positive predictions that are correct|A model flags 50 crops as diseased and 45 truly are. Which metric equals 45/50?|Recall~Accuracy~Specificity
F1-score|is the harmonic mean of precision and recall|Which score balances precision and recall using their harmonic mean?|Accuracy~Specificity~Mean squared error
Exploratory data analysis|uses summaries and plots to inspect data before modeling|Which step helps identify unusual values and patterns before training?
Cross-validation|uses different subsets of the training data for repeated validation|Which procedure lets each of ten folds act as validation data once?
The target|is the output that the model is trained to predict|When predicting crop health from soil readings, what role does the health label play?|An input feature~A hyperparameter~A missing value
A feature|is an input variable used to make predictions|If soil moisture helps predict crop health, what is the role of soil moisture?|The target~The test set~A model score
n_estimators|sets the number of trees in a scikit-learn random forest|Which parameter should a developer change to grow 200 trees instead of 100?|max_depth~random_state~min_samples_leaf
max_depth|limits the length of a path from a tree’s root to a leaf|Which parameter can restrict how deep each decision tree grows?|n_estimators~random_state~n_jobs
Accuracy|measures the share of all predictions that are correct|Which metric is 93% if the model correctly classifies 93 of 100 records?|Recall~Precision~F1-score
Supervised learning|trains a model using examples paired with known outputs|Which approach learns from records already labeled healthy or diseased?|Clustering~Unsupervised learning~Random sampling
A test set|provides unseen records for the final performance evaluation|Which part of the dataset should stay unused until model selection is finished?|A training fold~A feature column~A target label
Data leakage|occurs when training uses information that should be unavailable|What problem can occur if test labels influence model selection?|Underfitting~Class imbalance~Random sampling
A duplicate record|is an observation stored more than once|What should be checked if identical observations appear on both sides of a split?
A confusion matrix|tabulates correct and incorrect predictions by class|Which table shows false positives and false negatives separately?|A histogram~A scatter plot~A learning curve
`),
deck('agri','AgriTech Pro','Applied Data Science',12,'Leaf',2,/agritech|crop health|crop classification|agricultur/i,`
Random Forest|was selected to model nonlinear patterns in crop health data|Which model did AgriTech Pro use to classify crop health?|K-Means~Linear Regression~Naive Bayes
93%|was the reported share of correctly classified crop records|What test accuracy was reported for the crop health classifier?|80%~90%~91%
91%|was the reported value of both recall and the F1-score|Which value was reported for both recall and the F1-score?|80%~93%~95%
An 80/20 split|reserved one fifth of the crop records for final testing|Which training and test split left 200 of every 1,000 records for testing?|A 70/30 split~A 90/10 split~A 60/40 split
Ten|was the number of validation folds used during tuning|How many folds did GridSearchCV use for the crop classifier?|Two~Five~Twenty
GridSearchCV|compared combinations of the tree count and maximum depth|Which tool searched the specified model settings using cross-validation?|StandardScaler~Tkinter~OpenCV
Recall|measures how many of the actual positive cases the model detected|Which metric helps assess how many diseased crops the model found?|Accuracy~Precision~Specificity
The F1-score|summarizes precision and recall using their harmonic mean|Which single measure did the project report to balance precision and recall?|Specificity~Accuracy~Training time
Data cleaning|included removing missing values and checking for duplicate records|Which preparation step addressed incomplete and repeated crop records?
A decision tree|is an individual branching model in a random forest|What type of individual model casts a vote in a random forest classifier?
Tkinter|provided the interface for the desktop prototype|Which Python library was used to build the desktop interface?|OpenCV~Pandas~NumPy
OpenCV|supported webcam capture in the prototype|Which library helped capture images from the webcam?|Tkinter~GridSearchCV~Pandas
Multithreading|helped the interface remain responsive during background work|Which technique lets background tasks run while the interface responds?
Input validation|checks whether a user’s entries are acceptable before processing|Which safeguard helps reject invalid readings before prediction?
Pandas|provided tabular data structures for preparing crop records|Which library offers a DataFrame for preparing crop records?|Tkinter~OpenCV~Pillow
Matplotlib|provided plotting tools for visual data exploration|Which library can plot the distribution of nutrient readings?|StandardScaler~Pillow~GridSearchCV
StandardScaler|was used to standardize numerical input features|Which preprocessing tool can transform a nonconstant feature to have zero mean and unit variance?|OpenCV~Tkinter~GridSearchCV
Overfitting|can make a model memorize training examples and perform poorly on new farms|What problem might explain excellent training scores and poor results on unfamiliar crops?
A dashboard|presented color-coded indicators and practical crop recommendations|What interface presented crop health assessments and nutrient readings together?
GitHub|hosted project documentation and versioned source code|Where did the developer document the project and maintain its code?|Tkinter~OpenCV~Pandas
`),
deck('space','The Solar System','Science',5,'Orbit',1,/solar system|astronomy|outer space|planets?|galax|\bspace\b|\bsun\b|\bmoon\b|\bearth\b/i,`
Jupiter|is the largest planet in our solar system|Which planet is the largest in our solar system?|Mars~Saturn~Earth
The Sun|is the star at the center of our solar system|Which object supplies most of the energy that warms Earth?
Mars|is nicknamed the Red Planet because of its rusty surface|Which planet looks red because iron in its soil has rusted?
Mercury|orbits closest to the Sun|Which planet completes an orbit of the Sun in the least time?
Saturn|has a bright system of rings made mostly of ice|Which planet is famous for its wide, bright icy rings?
Earth|is the only planet known to support life|On which planet have scientists confirmed living organisms?
Venus|has the hottest average surface temperature of all planets|Which planet is hottest despite being second from the Sun?
Neptune|is the most distant of the eight planets from the Sun|Which planet has the longest year among the eight planets?
Uranus|rotates almost on its side compared with its orbit|Which planet appears to spin on its side?
The Moon|is Earth’s natural satellite|Which object causes most of the tidal pull on Earth?
An orbit|is the curved path an object takes around another body|What do we call the path Earth takes around the Sun?
Gravity|keeps the planets in orbit around the Sun|Which force prevents planets from moving away in straight lines?
Rotation|is the spinning of an object about its axis|What motion of Earth causes day and night?
Revolution|is one complete trip around another body|What motion takes Earth about 365 days to complete?
A comet|can form a glowing tail when its ice warms near the Sun|Which icy visitor can grow a tail pointing away from the Sun?
An asteroid|is a small rocky or metallic body orbiting the Sun|What kind of rocky object is common between Mars and Jupiter?
Pluto|was reclassified as a dwarf planet in 2006|Which former ninth planet is now classified as a dwarf planet?
A meteor|is a streak of light from an object entering the atmosphere|What is the scientific name for a shooting star?
A solar eclipse|occurs when the Moon blocks our view of the Sun|What event can darken the sky when the Moon passes in front of the Sun?
A lunar eclipse|occurs when the Moon passes into Earth’s shadow|What event can make the full Moon appear reddish in Earth’s shadow?
`),
deck('plants','Photosynthesis','Biology',7,'Leaf',2,/photosynth|plant biology|plant nutrition|chlorophyll|plants?|chloroplast/i,`
Chlorophyll|is the green pigment that absorbs light energy|Which pigment helps a leaf capture light energy?
Carbon dioxide|is the gas plants take in to build sugars|Which gas supplies the carbon atoms in glucose?
Oxygen|is the gas released when water is split during photosynthesis|Which gas bubbles out of an underwater plant in bright light?
A chloroplast|is a plant cell structure where photosynthesis takes place|Which organelle contains the pigment used in photosynthesis?
Glucose|is a simple sugar a plant can make using photosynthesis|Which simple sugar can a leaf produce using light energy?
Water|supplies the hydrogen for photosynthesis|Which liquid absorbed by roots supplies hydrogen to the plant?
A stoma|is a tiny opening on a leaf that allows gas exchange|What is the name of a single pore used for gas exchange in a leaf?
Sunlight|is the main energy source for photosynthesis outdoors|What energy source becomes limited when a plant is placed in shade?
Xylem|carries water from roots toward leaves|Which tissue transports water up the stem?
Phloem|transports sugars from leaves to other parts of the plant|Which tissue delivers sugars from leaves to growing roots?
Starch|stores excess glucose in many plants|Which stored carbohydrate turns blue-black with iodine?
Photosynthesis|uses light energy to make sugars from carbon dioxide and water|Which process turns light energy into chemical energy in plants?
A root hair|increases the surface area for absorbing water from soil|Which extension of a root cell helps take in water?
Transpiration|is the loss of water vapor from a plant’s surface|What process releases water vapor through leaf pores?
A guard cell|helps control the opening and closing of a leaf pore|Which cell changes shape to regulate gas exchange?
The Calvin cycle|uses fixed carbon to build sugar molecules in chloroplasts|Which cycle uses carbon dioxide to make a three-carbon sugar?
The stroma|is the fluid inside a chloroplast surrounding the thylakoids|Where in a chloroplast does the Calvin cycle occur?
A thylakoid|is a membrane sac that contains light-absorbing pigments|Which flattened sac holds the machinery for light reactions?
Cellular respiration|releases usable energy from sugars in plant cells|What process can supply a plant with usable energy at night?
A limiting factor|is a condition in short supply that restricts the rate of a process|If more light increases sugar production, what role was light playing?
`),
deck('fractions','Fractions','Mathematics',5,'Percent',3,/fractions?|decimals?|percent(age)?s?|numerator|denominator/i,`
The numerator|is the top number of a written fraction|Which part of a fraction counts the selected equal parts?
The denominator|is the bottom number of a written fraction|Which part tells how many equal pieces make one whole?
One half|has a decimal value of 0.5|What fraction of a pizza is left if 4 of 8 equal slices remain?
One quarter|has a decimal value of 0.25|What share of an hour is 15 minutes?
Three quarters|has a decimal value of 0.75|What fraction of a team is present if 9 of 12 players arrive?
An improper fraction|has a numerator greater than or equal to its positive denominator|What kind of fraction is 9/5?
A proper fraction|has a positive numerator smaller than its positive denominator|What kind of fraction is 3/7?
A mixed number|combines a whole number and a proper fraction|What form of number is 2 and 1/3?
An equivalent fraction|has the same value as another fraction|What is 6/8 in relation to 3/4?
A common denominator|is a shared bottom number for two or more fractions|What makes it possible to add the numerators directly?
One tenth|is equal to ten percent|What fraction of a meter is ten centimeters?
One fifth|is equal to twenty percent|What fraction of a class is 6 out of 30 students?
One eighth|is equal to 0.125|What fraction of a day is three hours?
One third|is equal to 2/6|What fraction of an hour is 20 minutes?
Two thirds|is equal to 6/9|What fraction of an hour is 40 minutes?
A reciprocal|is found by swapping the numerator and denominator of a nonzero fraction|What is 5/3 in relation to 3/5?
One whole|is represented by 12/12|What does the sum of 3/7 and 4/7 equal?
A unit fraction|has a numerator of one and a positive integer denominator|What do 1/3, 1/5 and 1/7 have in common?
The least common multiple|is the smallest shared positive multiple of two numbers|What gives the smallest common denominator for 1/6 and 1/8?
The greatest common factor|is the largest positive integer that divides two numbers exactly|Which number can divide the top and bottom to simplify a fraction in one step?
`),
deck('water','The Water Cycle','Earth Science',5,'Droplets',1,/water cycle|hydrolog|rainfall|precipitation|evaporation/i,`
Evaporation|turns liquid water into water vapor|Which process causes a puddle to shrink on a sunny day?
Condensation|changes water vapor into liquid droplets|Which process forms droplets on the outside of a cold glass?
Precipitation|is water that falls from clouds to Earth|What term includes rain, snow, sleet and hail?
Transpiration|releases water vapor through plant leaves|How does water absorbed by a tree return to the air through its leaves?
Surface runoff|flows over land into streams and rivers|What carries rainwater downhill over a paved road?
Infiltration|is the movement of water into soil from the surface|Which process happens as rain soaks into a garden bed?
Groundwater|fills cracks and spaces beneath Earth’s surface|What water source is tapped by a well?
A cloud|is a visible mass of tiny droplets or ice crystals in the air|What forms high above the ground as moist air cools?
The Sun|provides most of the energy driving the water cycle|What provides the heat for ocean water to evaporate?
Gravity|pulls water downhill toward lower elevations|Which force causes rain to fall to Earth?
Freezing|turns liquid water into solid ice|Which change forms ice on the surface of a pond?
Melting|turns ice into liquid water|Which change sends water down a snow-covered mountain in spring?
Sublimation|turns ice directly into water vapor|What process allows ice to disappear without becoming liquid first?
A glacier|is a large mass of ice that moves slowly across land|What moving body of ice stores freshwater for long periods?
An aquifer|is a layer of rock or sediment that stores and transmits groundwater|Which underground layer can supply water to many wells?
Water vapor|is the invisible gaseous form of water|What form of water enters the air when clothes dry?
Humidity|describes the amount of water vapor in the air|What property of air increases when water evaporates into a closed room?
Collection|occurs when water gathers in lakes, rivers and oceans|Which stage describes rainwater accumulating in a lake?
The ocean|holds most of the water on Earth|Which reservoir contains most of the planet’s water?
A watershed|is an area of land that drains to a shared outlet|What is the name for the land draining into one river system?
`),
deck('python','Python Programming','Computer Science',9,'CodeXml',0,/python|coding|programming( basics)?$/i,`
print()|displays output in the console|Which Python function can display a greeting in the console?
input()|reads a line of user input as a string|Which function can ask a user to enter their name?
A list|is an ordered, mutable collection of items|Which collection allows you to append another student’s name?
A tuple|is an ordered collection whose entries cannot be reassigned|Which collection can store a fixed pair of coordinates?
A dictionary|stores key–value pairs|Which structure can map student names to scores?
A set|stores unique elements without a guaranteed order|Which built-in collection would remove duplicate names?
A for loop|iterates over items in a sequence|What can run a block once for every item in a list?
A while loop|repeats a block as long as a condition is true|What loop could keep asking for input until a condition changes?
len()|returns the number of items in a collection|Which function finds how many characters a string contains?
int()|can convert a string of digits to an integer|Which function can turn the text “42” into the whole number 42?
A string|represents a sequence of characters|Which type represents a line of text?
A Boolean|has a value of True or False|What kind of value does the expression 5 > 3 produce?
A variable|is a name that refers to a value|What does the name score represent in score = 12?
Indentation|groups statements into code blocks in Python|What tells Python which lines belong inside an if statement?
The def keyword|starts a function definition|Which keyword introduces a named function?
The return statement|sends a result back to the calling code|What should a function use to pass a computed value back to its caller?
A comment|can begin with a hash sign and is ignored during execution|How can a programmer explain a line without changing its behavior?
The break statement|ends the nearest enclosing loop immediately|Which statement exits a search loop after the target is found?
A zero index|identifies the first element in a nonempty Python list|What index retrieves the first item from a list?
range()|produces an integer sequence with an excluded stop value|Which built-in can generate the numbers 0 through 4 given the argument 5?
`),
deck('sql','SQL and Databases','Computer Science',12,'Database',2,/database|rdbms|dbms|\bsql\b|mysql|normalization/i,`
SELECT|retrieves data from one or more tables|Which command displays the names of students in a table?
A primary key|uniquely identifies each row and cannot be null|Which constraint could ensure every account ID is unique and present?
WHERE|filters rows before grouping|Which clause limits the rows to products priced above 500?
UPDATE|changes values in existing rows|Which command can change the salary of an existing employee?
INSERT|adds new rows to a table|Which command creates a record for a new student?
DELETE|removes selected rows from a table|Which command can remove one product without dropping the table?
COMMIT|makes a successful transaction permanent|What command should finish a successful transfer between two accounts?
ROLLBACK|cancels uncommitted changes in a transaction|Which command can undo a withdrawal if the transaction fails?
A foreign key|links values in one table to a key in a referenced table|What enforces a link between an order and its customer?
GROUP BY|collects rows with shared values for aggregation|Which clause lets you calculate a separate total for each class?
HAVING|filters groups after aggregation|Which clause keeps only groups with more than five rows?
ORDER BY|sorts the rows of a query result|Which clause can list products from lowest to highest price?
INNER JOIN|returns matching combinations of rows from two inputs|Which join excludes rows that have no match in the other table?
LEFT JOIN|retains all rows from the left input even without a match|Which join lists all customers even if some have placed no orders?
COUNT(*)|counts every row in a result including rows with nulls|Which expression counts all rows regardless of missing values?
ALTER TABLE|changes the structure of an existing table|Which command can add a column to an existing table?
DROP TABLE|removes a table and its definition|Which command removes both the stored data and the table structure?
A transaction|groups operations into a single unit of work|What lets two balance changes succeed or fail together?
Normalization|organizes related data to reduce redundancy|Which process reduces repeated data by separating related tables?
DISTINCT|eliminates duplicate rows from a query result|Which keyword lists each city only once in a single-column result?
`),
deck('grammar','Parts of Speech','English',6,'BookA',3,/english grammar|parts of speech|nouns?|verbs?|adjectives?/i,`
A noun|names a person, place, thing or idea|What part of speech is “garden” in “Our garden grows”?
A verb|expresses an action or state of being|What part of speech is “runs” in “Neha runs daily”?
An adjective|describes a noun or pronoun|Which part of speech describes the sky in “a blue sky”?
An adverb|can modify a verb, adjective or another adverb|What part of speech is “quietly” in “The cat moved quietly”?
A pronoun|can stand in place of a noun phrase|What part of speech is “she” in “She is reading”?
A conjunction|connects words, phrases or clauses|Which part of speech links the ideas in “I read and I write”?
A preposition|can show the relationship between a noun and its position in space|What part of speech is “under” in “under the table”?
An interjection|expresses a sudden feeling as a short exclamation|Which part of speech is “Wow!”?
A proper noun|names a particular person or place and begins with a capital letter|Which kind of noun is “Bengaluru”?
A collective noun|names a group treated as a unit|What kind of noun is “team”?
A possessive determiner|comes before a noun to show ownership|What role does “my” play in “my bag”?
An abstract noun|names an idea or quality rather than a physical object|Which type of noun is “kindness”?
A plural noun|usually refers to more than one person or thing|Which kind of noun is “children”?
A definite article|identifies a specific noun using the word “the”|What role does “the” play in “the last bus”?
An indefinite article|uses “a” or “an” before a singular countable noun|What kind of article appears in “an orange”?
A helping verb|works with a main verb to express tense or possibility|What role does “has” play in “She has finished”?
A comparative adjective|compares two people or things|What form of adjective is “taller”?
A superlative adjective|marks the highest or lowest degree in a group|What form of adjective is “tallest”?
A reflexive pronoun|refers back to the subject of its own clause|What type of pronoun is “herself” in “She taught herself”?
A countable noun|can refer to separate items counted with numbers|What kind of noun is “apple” in “three apples”?
`),
deck('stats','Descriptive Statistics','Mathematics',11,'ChartNoAxesColumn',0,/statistics|probability|data analysis|mean median|standard deviation|sampling/i,`
The mean|is the sum of the observations divided by their count|Which average changes when one score rises and all others stay the same?
The median|is the middle value or the average of the two middle values in sorted data|Which measure of center is less sensitive than the mean to extreme incomes?
The mode|is a value occurring most frequently|Which statistic identifies the most popular shoe size?
The range|equals the maximum minus the minimum|Which measure of spread uses only the two extreme values?
Standard deviation|measures spread in the same units as the data using the square root of variance|Which statistic is the square root of the variance?
Variance|measures spread using squared deviations from the mean|Which statistic is the square of standard deviation?
A sample|is a subset of a larger population selected for study|What do we call 50 students chosen from a school of 800?
A population|includes every member of the group being studied|What do we call all the students if a study concerns the entire school?
An outlier|is unusually distant from the other observations|Which term describes a value of 100 among values near 10?
A histogram|groups numerical observations into intervals with adjoining bars|What chart could show how scores are distributed across intervals?
A scatter plot|displays paired numerical observations as points|What graph can show the relationship between height and weight?
Correlation|measures association between variables|What concept describes how two numerical quantities tend to vary together?
A simple random sample|gives every possible subset of a fixed size an equal chance of selection|What type of sample could be drawn by a fair lottery without replacement?
A frequency|counts how often a value or category appears|What is recorded when a tally shows how often each answer occurs?
The interquartile range|equals the third quartile minus the first quartile|Which statistic describes the width of the middle half of a distribution?
The first quartile|marks the 25th percentile|What divides roughly the lowest quarter of sorted values from the rest?
The third quartile|marks the 75th percentile|What marks the upper boundary of the middle half of a distribution?
A bar chart|compares categories using separate bars|Which graph could compare the number of students in different clubs?
A box plot|shows the median and quartiles in a box with whiskers|Which plot makes the spread and median of different groups easy to compare?
A census|collects information from all population members|What kind of survey includes every person in the target group?
`)
];
const mathDeck = {id:'math',title:'Multiplication',subject:'Mathematics',grade:4,icon:'Calculator',color:1,match:/multipli|times table|division|addition|subtraction|arithmetic|algebra|linear equations|\bmath(s|ematics)?\b/i};
const TEMPLATES=[...DECKS,mathDeck];
