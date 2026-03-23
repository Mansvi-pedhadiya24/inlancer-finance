"""change contact to string

Revision ID: c5b254f925c5
Revises: 036dd8452e80
Create Date: 2026-03-05 13:19:53.808643

"""
from typing import Sequence, Union
from alembic import op
import sqlalchemy as sa

# revision identifiers, used by Alembic.
revision: str = 'c5b254f925c5'
down_revision: Union[str, Sequence[str], None] = '036dd8452e80'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # Hum 'contact' column ka type INTEGER se VARCHAR(255) kar rahe hain
    op.alter_column('users', 'contact',
               existing_type=sa.Integer(),
               type_=sa.String(length=255),
               existing_nullable=False)


def downgrade() -> None:
    # Wapas Integer karne ke liye
    op.alter_column('users', 'contact',
               existing_type=sa.String(length=255),
               type_=sa.Integer(),
               existing_nullable=False)