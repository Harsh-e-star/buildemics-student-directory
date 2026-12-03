import { empty, type PublicProfile } from "./profile.ts";

const students = [
  ["Ananya Sharma", "Environmental Science", "10", "Mapping urban heat islands", "Mapped how tree cover changes surface temperatures around neighbourhoods using satellite imagery.", ["GIS", "Python", "Data analysis"]],
  ["Arjun Mehta", "Robotics", "11", "Building robots for everyday spaces", "Built a low-cost rover and compared how different sensors detect obstacles indoors.", ["Arduino", "CAD", "Electronics"]],
  ["Ishita Rao", "Computer Science", "12", "Making local languages more accessible", "Prototyped a Kannada reading aid and documented which types of text were hardest for the model to recognise.", ["Python", "Machine learning", "Accessibility"]],
  ["Kabir Iyer", "Physics", "11", "Listening to the night sky", "Studied everyday sources of radio interference while assembling a small radio telescope.", ["Signal processing", "Electronics", "Python"]],
  ["Mira Bhat", "Economics", "10", "How students get to school", "Designed anonymous travel diaries to explore how bus fares and routes influence students’ commute choices.", ["Survey design", "Data analysis", "Writing"]],
  ["Dev Patel", "Renewable Energy", "12", "Comparing solar panel angles", "Built a tabletop mount and compared how panel angle affected power output at different times of day.", ["CAD", "Prototyping", "Data analysis"]],
  ["Rhea Menon", "Biology", "9", "Tracing inheritance in pea plants", "Built a digital model to explore how inherited traits appear across generations of pea plants.", ["Genetics", "Modeling", "Data analysis"]],
  ["Neil Das", "Public Health", "10", "Mapping access to drinking water", "Used public water fountain locations to explore how access varies across city parks.", ["GIS", "Data visualisation", "Writing"]],
  ["Sana Verma", "Psychology", "11", "Making charts easier to understand", "Created chart layouts with accessible colour palettes and explored how colour choices affect visual attention.", ["Accessibility", "Data visualisation", "Prototyping"]],
] as const;

const topics = ["Urban climate", "Robotics", "AI in education", "Radio astronomy", "Transport access", "Solar energy", "Inheritance", "Water access", "Visual attention"];

export const samples: PublicProfile[] = students.map(([name, subject, grade, title, summary, skills], index) => ({
  ...empty, name, subject, grade, headline: title, about: summary, interests: [topics[index]], skills: [...skills],
  slug: name.toLowerCase().replaceAll(" ", "-"), verified: index < 3, sample: true,
  [index < 3 ? "research" : "projects"]: [{ title, summary, approach: "", outcome: "", url: "" }],
}));
