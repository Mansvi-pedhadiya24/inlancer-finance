"""add debit credit to user_account

Revision ID: 3619929b5ffa
Revises: 77dd31b46b5e
Create Date: 2026-03-10 12:56:11.648410

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import mysql

# revision identifiers, used by Alembic.
revision: str = '3619929b5ffa'
down_revision: Union[str, Sequence[str], None] = '77dd31b46b5e'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column('user_account', sa.Column('total_debit', sa.Float(), nullable=False, server_default='0'))
    op.add_column('user_account', sa.Column('total_credit', sa.Float(), nullable=False, server_default='0'))

def downgrade() -> None:
    op.drop_column('user_account', 'total_credit')
    op.drop_column('user_account', 'total_debit')