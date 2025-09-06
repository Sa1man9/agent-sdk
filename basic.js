import { Agent, run, tool } from '@openai/agents';
import 'dotenv/config'
import z from 'zod';

const getCurrentTime= tool({
    name:'get_current_time',
    model:"gpt-4.1-mini",
    description:"This tool returns current time",
    parameters:z.object({}),
    async execute(){
        return new Date().toString();
    }
});

const getMenuTool= tool({
    name:"get_menu",
    model:"gpt-4.1-mini",
    description: "Fetches and returns the menu items",
    parameters: z.object({}),
    async execute(){
        return {
            Drinks: {
                Chai: 'INR 50',
                Coffee: 'INR 70',
            },
            Veg: {
                DalMakhni: 'INR 250',
                Panner: 'INR 400',
            },
        };
    }
});

const cookingAgent= new Agent({
    name:"Cooking Agent",
    model:"gpt-4.1-mini",
    tools:[getCurrentTime, getMenuTool],
    instructions:`
    You're a helpfull cooking assistant who is speacialized in cooking food.
    You help the users with food options and receipes and help them cook food
    `
})

const codingAgent = new Agent({
  name: 'Coding Agent',
  model:"gpt-4.1-mini",
  instructions: `
        You are an expert coding assistant particullarly in Javascript
    `,
});

//still in beta

const gatewayAgent= Agent.create({
    name:'Triage Agent',
    model:"gpt-4.1-mini",
      instructions: `
    You have list of handoffs which you need to use to handoff the current user query to the correct agent.
    You should hand off toCoding Agent if user asks about a coding question.
    You should hand off to Cooking Agent if question is realted to Cooking.
  `,
    handoffs:[codingAgent,cookingAgent]
})

async function chatWithAgent(query){
    const result= await run(gatewayAgent,query);

    console.log("final output",result.finalOutput)

    console.log("agent name",result.lastAgent.name)
      console.log(`History`, result.history);

}

chatWithAgent('I want to cook a cake, what are all the menu items');