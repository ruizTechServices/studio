"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from 'next/link';
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarFooter,
  SidebarInset,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarProvider,
  SidebarTrigger,
  SidebarGroup,
  SidebarGroupLabel,
} from "@/components/ui/sidebar";
import { 
  BrainCircuit, 
  MessageSquare, 
  Plus, 
  Settings, 
  Download, 
  Upload, 
  ThumbsUp,
  User,
  Bot,
  Send,
  Zap,
  Star
} from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "./ui/badge";
import { Logo } from "./logo";
import { useToast } from "@/hooks/use-toast";
import { getModelForMessage } from "@/app/actions";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Separator } from "./ui/separator";

type Message = {
  id: string;
  role: "user" | "assistant";
  content: string;
  model?: string;
};

type Conversation = {
  id: string;
  title: string;
  messages: Message[];
};

const initialConversations: Conversation[] = [
  {
    id: "conv-1",
    title: "The Nature of Reality",
    messages: [
      { id: "msg-1", role: "user", content: "What is the nature of reality?" },
      { id: "msg-2", role: "assistant", content: "That's a profound question! Philosophers have debated this for centuries. Some believe in an objective reality independent of our minds, while others argue that reality is a social construct or a product of consciousness. What are your thoughts on this complex topic?" },
    ],
  },
  {
    id: "conv-2",
    title: "Recipe for Sourdough",
    messages: [
       { id: "msg-3", role: "user", content: "Can you give me a simple recipe for a sourdough starter?" },
    ],
  },
];

const models = {
  reasoning: [
    { id: 'gpt-4o', name: 'GPT-4o' },
    { id: 'claude-3-opus', name: 'Claude 3 Opus' },
    { id: 'gemini-1.5-pro', name: 'Gemini 1.5 Pro' },
    { id: 'mistral-large', name: 'Mistral Large' },
    { id: 'deepseek-v2', name: 'DeepSeek-V2' },
  ],
  standard: [
    { id: 'gemini-flash', name: 'Gemini Flash' },
  ],
};

const userTier = "Reasoning"; // "Standard" or "Reasoning"

function ChatSidebar({ conversations, activeConversationId, setActiveConversationId, createNewConversation }: {
  conversations: Conversation[];
  activeConversationId: string;
  setActiveConversationId: (id: string) => void;
  createNewConversation: () => void;
}) {
  return (
    <>
      <SidebarHeader>
        <div className="flex items-center gap-2">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
              <Logo className="h-6 w-6" />
            </div>
            <div className="flex flex-col">
              <h1 className="font-headline text-lg font-semibold tracking-tight">LLM Central</h1>
              <Badge variant="outline" className="w-fit border-primary/50 text-primary">{userTier} Tier</Badge>
            </div>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
           <Button className="w-full" onClick={createNewConversation}>
              <Plus className="mr-2 h-4 w-4" />
              New Chat
           </Button>
        </SidebarGroup>
        <SidebarGroup>
          <SidebarGroupLabel>Recent</SidebarGroupLabel>
          <SidebarMenu>
            {conversations.map((conv) => (
              <SidebarMenuItem key={conv.id}>
                <SidebarMenuButton
                  onClick={() => setActiveConversationId(conv.id)}
                  isActive={activeConversationId === conv.id}
                  className="justify-start"
                  tooltip={conv.title}
                >
                  <MessageSquare />
                  <span>{conv.title}</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
         <SidebarMenu>
            <SidebarMenuItem>
                <Link href="/feedback" className="w-full">
                    <SidebarMenuButton className="justify-start" tooltip="Give Feedback">
                        <ThumbsUp />
                        <span>Feedback</span>
                    </SidebarMenuButton>
                </Link>
            </SidebarMenuItem>
            <SidebarMenuItem>
                <SidebarMenuButton className="justify-start" tooltip="Settings">
                    <Settings />
                    <span>Settings</span>
                </SidebarMenuButton>
            </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </>
  );
}

function ChatHeader({ conversation, isRouterEnabled, setRouterEnabled, selectedModel, setSelectedModel, uploadHistory, downloadHistory }: {
  conversation: Conversation;
  isRouterEnabled: boolean;
  setRouterEnabled: (enabled: boolean) => void;
  selectedModel: string;
  setSelectedModel: (model: string) => void;
  uploadHistory: () => void;
  downloadHistory: () => void;
}) {
  const availableModels = userTier === "Reasoning" ? [...models.reasoning, ...models.standard] : models.standard;

  return (
    <header className="flex h-16 shrink-0 items-center justify-between border-b bg-background/50 px-4 backdrop-blur-sm md:h-20 md:px-6">
      <div className="flex items-center gap-2">
        <SidebarTrigger className="md:hidden" />
        <h2 className="font-headline text-xl font-semibold md:text-2xl">{conversation.title}</h2>
      </div>
      <div className="flex items-center gap-4">
        <div className="hidden items-center gap-2 md:flex">
          <Switch id="router-mode" checked={isRouterEnabled} onCheckedChange={setRouterEnabled} />
          <Label htmlFor="router-mode" className="flex items-center gap-2">
            <BrainCircuit className="h-5 w-5" />
            Auto-Router
          </Label>
        </div>
        <Select value={selectedModel} onValueChange={setSelectedModel} disabled={isRouterEnabled}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="Select a model" />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <Label className="px-2 text-xs font-bold uppercase">Reasoning</Label>
              {models.reasoning.map(m => <SelectItem key={m.id} value={m.id} disabled={userTier !== 'Reasoning'}>{m.name}</SelectItem>)}
            </SelectGroup>
            <SelectGroup>
              <Label className="px-2 text-xs font-bold uppercase">Standard</Label>
              {models.standard.map(m => <SelectItem key={m.id} value={m.id}>{m.name}</SelectItem>)}
            </SelectGroup>
          </SelectContent>
        </Select>
        <div className="hidden items-center gap-2 md:flex">
            <Button variant="outline" size="icon" onClick={uploadHistory} aria-label="Upload history">
                <Upload className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="icon" onClick={downloadHistory} aria-label="Download history">
                <Download className="h-4 w-4" />
            </Button>
        </div>
      </div>
    </header>
  );
}

function ChatMessage({ message }: { message: Message }) {
  const isUser = message.role === 'user';
  return (
    <div className={`flex items-start gap-4 p-4 ${isUser ? '' : 'bg-muted/30'}`}>
      <Avatar className="h-8 w-8 shrink-0">
        <AvatarFallback>{isUser ? <User/> : <Bot/>}</AvatarFallback>
      </Avatar>
      <div className="flex-1 space-y-2">
        <p className="font-bold">{isUser ? 'You' : 'Assistant'}{message.model && <span className="ml-2 text-xs font-normal text-muted-foreground">via {message.model}</span>}</p>
        <p className="leading-relaxed">{message.content}</p>
      </div>
    </div>
  );
}

function ChatInput({ onSend }: { onSend: (message: string) => void }) {
    const [input, setInput] = useState("");
    const textareaRef = useRef<HTMLTextAreaElement>(null);

    const handleSend = () => {
        if (input.trim()) {
            onSend(input.trim());
            setInput("");
            textareaRef.current?.focus();
        }
    };
    
    const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    return (
        <div className="sticky bottom-0 bg-background/80 p-4 backdrop-blur-sm">
            <div className="relative">
                <Textarea
                    ref={textareaRef}
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Ask anything..."
                    className="min-h-[60px] resize-none pr-12 text-base"
                />
                <Button 
                    type="submit" 
                    size="icon" 
                    className="absolute bottom-2 right-2"
                    onClick={handleSend}
                    disabled={!input.trim()}
                >
                    <Send className="h-4 w-4" />
                </Button>
            </div>
        </div>
    )
}

function ChatView({ conversation, addMessage, isRouterEnabled, setRouterEnabled, selectedModel, setSelectedModel }: {
  conversation: Conversation;
  addMessage: (message: string, model?: string) => void;
  isRouterEnabled: boolean;
  setRouterEnabled: (enabled: boolean) => void;
  selectedModel: string;
  setSelectedModel: (model: string) => void;
}) {
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  useEffect(() => {
    if (scrollAreaRef.current) {
        const viewport = scrollAreaRef.current.querySelector('div[data-radix-scroll-area-viewport]');
        if (viewport) {
             viewport.scrollTop = viewport.scrollHeight;
        }
    }
  }, [conversation.messages]);

  const handleSend = async (content: string) => {
    if (isRouterEnabled) {
      toast({ title: "Routing...", description: "Finding the best model for your prompt." });
      const model = await getModelForMessage(content, userTier);
      toast({ title: "Model Selected!", description: `Using ${model} for this response.` });
      addMessage(content, model);
    } else {
      addMessage(content, selectedModel);
    }
  };

  const uploadHistory = () => toast({ title: "Coming soon!", description: "Chat history import will be available shortly." });
  const downloadHistory = () => toast({ title: "Coming soon!", description: "Chat history export will be available shortly." });

  return (
    <div className="flex h-full flex-col">
      <ChatHeader
        conversation={conversation}
        isRouterEnabled={isRouterEnabled}
        setRouterEnabled={setRouterEnabled}
        selectedModel={selectedModel}
        setSelectedModel={setSelectedModel}
        uploadHistory={uploadHistory}
        downloadHistory={downloadHistory}
      />
      <ScrollArea className="flex-1" ref={scrollAreaRef}>
          {conversation.messages.map((msg) => <ChatMessage key={msg.id} message={msg} />)}
      </ScrollArea>
      <ChatInput onSend={handleSend} />
    </div>
  );
}


function UpgradeDialog({ open, onOpenChange }: { open: boolean, onOpenChange: (open: boolean) => void }) {
  const { toast } = useToast();
  
  const handlePurchase = (tier: string) => {
    toast({
        title: "Redirecting to Checkout",
        description: `You are purchasing the ${tier} tier. This is a mock action.`
    });
    onOpenChange(false);
  };
  
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle className="font-headline text-2xl text-center">You're Out of Free Messages!</AlertDialogTitle>
          <AlertDialogDescription className="text-center">
            Choose a plan to continue the conversation. You'll get unlimited access for 24 hours.
          </AlertDialogDescription>
        </AlertDialogHeader>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 my-4">
          <Card className="flex flex-col">
            <CardHeader>
              <CardTitle className="font-headline">Standard</CardTitle>
              <p className="text-3xl font-bold">$1 <span className="text-sm font-normal text-muted-foreground">/ 24 hours</span></p>
            </CardHeader>
            <CardContent className="flex-grow space-y-2 text-sm text-muted-foreground">
                <p className="flex items-center gap-2"><Zap className="h-4 w-4 text-accent"/> Access to fast, distilled models.</p>
                <p className="flex items-center gap-2"><Zap className="h-4 w-4 text-accent"/> Great for general chat & summarization.</p>
            </CardContent>
            <div className="p-6 pt-0">
                 <Button className="w-full" onClick={() => handlePurchase('Standard')}>Choose Standard</Button>
            </div>
          </Card>
          <Card className="border-primary flex flex-col ring-2 ring-primary">
            <CardHeader>
              <CardTitle className="font-headline">Reasoning</CardTitle>
              <p className="text-3xl font-bold">$5 <span className="text-sm font-normal text-muted-foreground">/ 24 hours</span></p>
            </CardHeader>
            <CardContent className="flex-grow space-y-2 text-sm text-muted-foreground">
                <p className="flex items-center gap-2"><Star className="h-4 w-4 text-primary"/> Access to all models, including GPT-4o.</p>
                <p className="flex items-center gap-2"><Star className="h-4 w-4 text-primary"/> Perfect for complex reasoning & coding.</p>
                <p className="flex items-center gap-2"><Star className="h-4 w-4 text-primary"/> Unlocks Auto-Router capabilities.</p>
            </CardContent>
            <div className="p-6 pt-0">
                 <Button className="w-full bg-primary hover:bg-primary/90" onClick={() => handlePurchase('Reasoning')}>Choose Reasoning</Button>
            </div>
          </Card>
        </div>
        
        <AlertDialogFooter>
          <AlertDialogCancel>Maybe Later</AlertDialogCancel>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}


export function ChatPage() {
  const [conversations, setConversations] = useState<Conversation[]>(initialConversations);
  const [activeConversationId, setActiveConversationId] = useState<string>("conv-1");
  const [isRouterEnabled, setRouterEnabled] = useState<boolean>(false);
  const [selectedModel, setSelectedModel] = useState<string>(models.reasoning[0].id);

  const [messageCount, setMessageCount] = useState(0);
  const [showUpgradeDialog, setShowUpgradeDialog] = useState(false);
  const FREE_MESSAGE_LIMIT = 3;


  const activeConversation = conversations.find(
    (conv) => conv.id === activeConversationId
  ) || conversations[0];

  const addMessage = (content: string, modelName?: string) => {
     if (messageCount >= FREE_MESSAGE_LIMIT) {
        setShowUpgradeDialog(true);
        return;
    }
    
    const newMessage: Message = {
      id: `msg-${Date.now()}`,
      role: "user",
      content,
    };
    
    const updatedConversations = conversations.map(conv => {
      if (conv.id === activeConversationId) {
        return { ...conv, messages: [...conv.messages, newMessage] };
      }
      return conv;
    });
    setConversations(updatedConversations);
    setMessageCount(c => c + 1);

    setTimeout(() => {
      const allModels = [...models.reasoning, ...models.standard];
      const model = allModels.find(m => m.id === modelName);

      const assistantResponse: Message = {
        id: `msg-${Date.now() + 1}`,
        role: "assistant",
        content: "This is a simulated response. In a real app, I would connect to an LLM to generate a proper reply based on your tier and model selection.",
        model: model?.name || (isRouterEnabled ? 'Auto' : undefined),
      };
       const updatedConversationsWithResponse = updatedConversations.map(conv => {
        if (conv.id === activeConversationId) {
          return { ...conv, messages: [...conv.messages, assistantResponse] };
        }
        return conv;
      });
      setConversations(updatedConversationsWithResponse);
    }, 1000);
  };
  
  const createNewConversation = () => {
    const newConv: Conversation = {
      id: `conv-${Date.now()}`,
      title: 'New Chat',
      messages: [],
    };
    setConversations([newConv, ...conversations]);
    setActiveConversationId(newConv.id);
  };

  return (
    <SidebarProvider>
      <div className="flex min-h-screen bg-background text-foreground">
        <Sidebar>
          <ChatSidebar
            conversations={conversations}
            activeConversationId={activeConversationId}
            setActiveConversationId={setActiveConversationId}
            createNewConversation={createNewConversation}
          />
        </Sidebar>
        <SidebarInset>
          <ChatView
            conversation={activeConversation}
            addMessage={addMessage}
            isRouterEnabled={isRouterEnabled}
            setRouterEnabled={setRouterEnabled}
            selectedModel={selectedModel}
            setSelectedModel={setSelectedModel}
          />
        </SidebarInset>
        <UpgradeDialog open={showUpgradeDialog} onOpenChange={setShowUpgradeDialog} />
      </div>
    </SidebarProvider>
  );
}
