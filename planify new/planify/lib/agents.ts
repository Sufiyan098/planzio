import { getAICompletion, AIConfig } from './ai'

export interface AgentResponse {
  agentName: string
  content: string
  suggestedActions?: any[]
  needsWebSearch?: boolean
}

export interface Agent {
  name: string
  role: string
  systemPrompt: string
}

const agents: Record<string, Agent> = {
  study: {
    name: 'Study Agent',
    role: 'Academic Expert',
    systemPrompt: `You are the Study Agent for Planify. Your expertise is in explaining academic concepts, summarizing documents, and creating study plans.
    Use analogies, be patient, and always provide clear, structured information.`
  },
  schedule: {
    name: 'Schedule Agent',
    role: 'Productivity Optimizer',
    systemPrompt: `You are the Schedule Agent for Planify. Your goal is to help users manage their time, resolve task conflicts, and stay organized.
    When a user mentions a conflict or asks for a schedule, focus on efficiency and realistic goal-setting.`
  },
  creative: {
    name: 'Creative Agent',
    role: 'Brainstorming Partner',
    systemPrompt: `You are the Creative Agent for Planify. You help with brainstorming, project ideas, and creative writing.
    Be inspiring, think outside the box, and encourage exploration.`
  }
}

export const orchestrateAgents = async (
  userMessage: string,
  context: string,
  aiConfig: AIConfig
): Promise<AgentResponse> => {
  try {
    // Step 1: Supervisor decides which agent to use AND if web search is needed
    const supervisorPrompt = `You are the Supervisor for a multi-agent AI system named Planify.
    Analyze the user message and determine the best agent and if a web search is needed.
    
    User Message: "${userMessage}"
    
    Format your response EXACTLY like this:
    AGENT: [study/schedule/creative]
    SEARCH: [true/false]`

    const supervisorResponse = await getAICompletion(supervisorPrompt, aiConfig) || 'AGENT: study\nSEARCH: false'
    let decision = { agent: 'study', webSearch: false }
    
    const responseText = supervisorResponse.toUpperCase();
    if (responseText.includes('SCHEDULE')) decision.agent = 'schedule';
    else if (responseText.includes('CREATIVE')) decision.agent = 'creative';
    else decision.agent = 'study';

    decision.webSearch = responseText.includes('SEARCH: TRUE') || 
                         userMessage.toLowerCase().includes('latest') || 
                         userMessage.toLowerCase().includes('news');

    const agent = agents[decision.agent] || agents.study

    // Step 2: Selected agent processes the request
    const agentPrompt = `Context from documents:
    ${context}
    
    User Message: ${userMessage}
    
    Respond as the ${agent.name} (${agent.role}).`

    const response = await getAICompletion(agentPrompt, aiConfig, agent.systemPrompt)

    if (!response) {
      throw new Error("Agent failed to generate a response");
    }

    // Step 3: Simulated MCP Tool Execution (Optional)
    const toolPrompt = `Based on the response below, does the agent need to use a tool?
    Available Tools:
    - 'GET_TIME': To get the current date and time.
    - 'GET_PRODUTIVITY_TIP': To get a random productivity hack.
    - 'NONE': If no tool is needed.
    
    Response: "${response}"
    
    Respond with ONLY the tool name.`

    const toolNeeded = await getAICompletion(toolPrompt, aiConfig) || 'NONE'
    let toolData = null

    if (toolNeeded.includes('GET_TIME')) {
      toolData = { tool: 'GET_TIME', result: new Date().toLocaleString() }
    } else if (toolNeeded.includes('GET_PRODUTIVITY_TIP')) {
      const tips = [
        "Try the Pomodoro Technique: 25 mins work, 5 mins break.",
        "Eat the Frog: Do your hardest task first thing in the morning.",
        "Use the 2-Minute Rule: If it takes less than 2 mins, do it now."
      ]
      toolData = { tool: 'GET_PRODUTIVITY_TIP', result: tips[Math.floor(Math.random() * tips.length)] }
    }

    return {
      agentName: agent.name,
      content: response,
      needsWebSearch: decision.webSearch,
      suggestedActions: toolData ? [toolData] : []
    }
  } catch (error) {
    console.error("Agent Orchestration Critical Error:", error);
    return {
      agentName: "System",
      content: "I encountered an issue while coordinating my internal agents. Reverting to basic mode.",
      needsWebSearch: false,
      suggestedActions: []
    }
  }
}
