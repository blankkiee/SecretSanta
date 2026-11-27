import CreateForm from "@/components/CreateForm";

export default function Home() {
  return (
    <>
      <header className="hero">
        <span className="eyebrow">Secret Santa</span>
        <h1>Gift Exchange</h1>
        <p className="muted">Everyone picks a mystery box. Inside is the person they give a gift to. Only they can see it.</p>
      </header>

      <div className="steps">
        <div><b>1</b>Add everyone's names</div>
        <div><b>2</b>Send each person their private link</div>
        <div><b>3</b>They pick a box to see who they got</div>
      </div>

      <CreateForm />
    </>
  );
}
