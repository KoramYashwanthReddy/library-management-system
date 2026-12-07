create table if not exists support_tickets (
    id uuid primary key,
    ticket_number varchar(40) not null unique,
    category varchar(120) not null,
    subject varchar(180) not null,
    description varchar(4000) not null,
    status varchar(40) not null,
    priority varchar(40) not null,
    requester_username varchar(120) not null,
    requester_name varchar(180),
    requester_email varchar(254),
    requester_role varchar(80),
    assigned_to varchar(120),
    resolution varchar(2000),
    created_at timestamp with time zone not null,
    updated_at timestamp with time zone not null,
    resolved_at timestamp with time zone
);

create index if not exists idx_support_tickets_status on support_tickets(status);
create index if not exists idx_support_tickets_role on support_tickets(requester_role);
create index if not exists idx_support_tickets_requester on support_tickets(requester_username);
create index if not exists idx_support_tickets_created_at on support_tickets(created_at);
